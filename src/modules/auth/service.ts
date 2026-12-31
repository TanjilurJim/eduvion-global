import "server-only";
import { randomUUID } from "node:crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { getDatabase } from "@/infrastructure/database";
import {
  requireSuperAdmin,
  type AuthActor,
} from "@/modules/users/authorization";
import {
  findActiveUserForAuth,
  findUserByEmailForLogin,
  getUserAccessSnapshot,
  touchUserLastLogin,
} from "@/modules/users/repository";
import { users } from "@/modules/users/schema";
import {
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from "@/shared/errors";
import { verifyPassword } from "./password";
import { refreshTokens } from "./schema";
import {
  generateRefreshToken,
  hashRefreshToken,
  REFRESH_TOKEN_TTL_SECONDS,
  signAccessToken,
  verifyAccessToken,
} from "./tokens";
import type { ClientType } from "./validators";

export interface AuthSessionResult {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  actor: AuthActor;
}

function buildExpiresAt(now = new Date()): Date {
  return new Date(now.getTime() + REFRESH_TOKEN_TTL_SECONDS * 1000);
}

// Serialize token issuance with account updates so password changes revoke concurrent logins too.
async function lockSessionOwner(
  tx: Pick<ReturnType<typeof getDatabase>, "select">,
  user: Pick<AuthActor, "id" | "tokenVersion">,
) {
  const [current] = await tx
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.id, user.id),
        eq(users.tokenVersion, user.tokenVersion),
        eq(users.isActive, true),
      ),
    )
    .for("update");
  if (!current)
    throw new UnauthorizedError("Account changed. Please sign in again.");
}

export async function loginWithPassword(input: {
  email: string;
  password: string;
  clientType: ClientType;
  deviceLabel?: string;
}): Promise<AuthSessionResult> {
  const user = await findUserByEmailForLogin(input.email);
  if (!user) {
    throw new UnauthorizedError(
      "Invalid email or password.",
      "invalid_credentials",
    );
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError(
      "Invalid email or password.",
      "invalid_credentials",
    );
  }

  if (!user.isActive) {
    throw new UnauthorizedError(
      "This account has been deactivated.",
      "account_disabled",
    );
  }

  const db = getDatabase();
  const rawRefreshToken = generateRefreshToken();
  const familyId = randomUUID();

  // Serialize session creation with password changes so a stale login cannot survive revocation.
  const [session] = await db.transaction(async (tx) => {
    await lockSessionOwner(tx, user);
    return tx
      .insert(refreshTokens)
      .values({
        userId: user.id,
        familyId,
        tokenHash: hashRefreshToken(rawRefreshToken),
        clientType: input.clientType,
        deviceLabel: input.deviceLabel ?? null,
        expiresAt: buildExpiresAt(),
      })
      .returning({ id: refreshTokens.id });
  });

  await touchUserLastLogin(user.id);

  const [{ token: accessToken, expiresIn }, access] = await Promise.all([
    signAccessToken({
      sub: user.id,
      sid: session.id,
      tv: user.tokenVersion,
    }),
    getUserAccessSnapshot(user.id),
  ]);

  return {
    accessToken,
    expiresIn,
    refreshToken: rawRefreshToken,
    actor: {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      tokenVersion: user.tokenVersion,
      sessionId: session.id,
      isSuperAdmin: access.isSuperAdmin,
      roles: access.roles,
      permissions: access.permissions,
    },
  };
}

// Resolve live permissions on every request, including changes to either side of a mimic session.
async function resolveSessionActor(
  owner: NonNullable<Awaited<ReturnType<typeof findActiveUserForAuth>>>,
  sessionId: string,
  targetId: string | null,
  targetVersion: number | null,
  starting = false,
): Promise<AuthActor> {
  const access = await getUserAccessSnapshot(owner.id);
  const admin = { ...owner, sessionId, ...access };
  if (!targetId) return admin;
  if (starting) requireSuperAdmin(admin);
  if (!admin.isSuperAdmin)
    throw new UnauthorizedError("Super Admin access has ended.");

  const [target, targetAccess] = await Promise.all([
    findActiveUserForAuth(targetId),
    getUserAccessSnapshot(targetId),
  ]);
  if (
    !target?.isActive ||
    target.id === owner.id ||
    targetAccess.isSuperAdmin
  ) {
    if (starting)
      throw new ForbiddenError(
        "Choose another active, non-Super Admin account.",
      );
    throw new UnauthorizedError("This mimic session has ended.");
  }
  if (!starting && target.tokenVersion !== targetVersion) {
    throw new UnauthorizedError("This mimic session was revoked.");
  }
  return {
    ...target,
    sessionId,
    ...targetAccess,
    mimickedBy: { id: owner.id, name: owner.name },
  };
}

export async function rotateRefreshToken(input: {
  refreshToken: string;
  clientType: ClientType;
  deviceLabel?: string;
  // Switch only when the signed bearer and HttpOnly cookie identify the same session.
  mimic?: { sessionId: string; targetId: string | null };
}): Promise<AuthSessionResult> {
  const db = getDatabase();
  const tokenHash = hashRefreshToken(input.refreshToken);

  const [existing] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, tokenHash))
    .limit(1);

  if (!existing) {
    throw new UnauthorizedError(
      "Invalid refresh token.",
      "invalid_refresh_token",
    );
  }

  // Reuse detection: if an already-revoked token is replayed, revoke the entire family.
  if (existing.revokedAt !== null) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(refreshTokens.familyId, existing.familyId),
          isNull(refreshTokens.revokedAt),
        ),
      );
    throw new UnauthorizedError(
      "Session revoked due to token reuse. Please sign in again.",
      "token_reuse",
    );
  }

  const now = new Date();
  if (existing.expiresAt.getTime() <= now.getTime()) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: now })
      .where(eq(refreshTokens.id, existing.id));
    throw new UnauthorizedError(
      "Refresh token has expired.",
      "refresh_expired",
    );
  }

  const user = await findActiveUserForAuth(existing.userId);
  if (!user || !user.isActive) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: now })
      .where(eq(refreshTokens.familyId, existing.familyId));
    throw new UnauthorizedError(
      "This account has been deactivated.",
      "account_disabled",
    );
  }

  // Changing identities rotates both tokens and invalidates the previous access immediately.
  const change = input.mimic;
  if (
    change &&
    (existing.id !== change.sessionId || existing.clientType !== "web")
  ) {
    throw new ForbiddenError(
      "Session changed. Reload before switching accounts.",
    );
  }
  if (change && Boolean(change.targetId) === Boolean(existing.mimicUserId)) {
    throw new BadRequestError("Invalid mimic transition.");
  }
  const targetId = change ? change.targetId : existing.mimicUserId;
  const actor = await resolveSessionActor(
    user,
    existing.id,
    targetId,
    existing.mimicTokenVersion,
    Boolean(change?.targetId),
  );
  // Returning must resolve to the original, still-authorized administrator.
  if (change && !targetId) requireSuperAdmin(actor);
  const newRawRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRawRefreshToken);

  const newSession = await db.transaction(async (tx) => {
    // Take the same account lock during rotation to avoid racing a password reset.
    await lockSessionOwner(tx, user);
    const [inserted] = await tx
      .insert(refreshTokens)
      .values({
        userId: user.id,
        familyId: existing.familyId,
        mimicUserId: targetId,
        mimicTokenVersion: targetId ? actor.tokenVersion : null,
        tokenHash: newTokenHash,
        clientType: existing.clientType || input.clientType,
        deviceLabel: input.deviceLabel ?? existing.deviceLabel,
        expiresAt: buildExpiresAt(now),
      })
      .returning({ id: refreshTokens.id });

    const [revoked] = await tx
      .update(refreshTokens)
      .set({
        revokedAt: now,
        replacedById: inserted.id,
      })
      .where(
        and(eq(refreshTokens.id, existing.id), isNull(refreshTokens.revokedAt)),
      )
      .returning({ id: refreshTokens.id });

    if (!revoked) {
      throw new UnauthorizedError(
        "Session refresh conflict. Please sign in again.",
        "refresh_conflict",
      );
    }

    return inserted;
  });

  // Bind the JWT to the session owner. Only the server-selected actor reaches permission checks.
  const { token: accessToken, expiresIn } = await signAccessToken({
    sub: user.id,
    sid: newSession.id,
    tv: user.tokenVersion,
  });

  return {
    accessToken,
    expiresIn,
    refreshToken: newRawRefreshToken,
    actor: { ...actor, sessionId: newSession.id },
  };
}

export async function logoutSession(input: {
  refreshToken?: string | null;
  sessionId?: string | null;
}): Promise<void> {
  const db = getDatabase();
  const now = new Date();

  if (input.refreshToken) {
    const tokenHash = hashRefreshToken(input.refreshToken);
    const [row] = await db
      .select({ familyId: refreshTokens.familyId })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (row) {
      await db
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(
          and(
            eq(refreshTokens.familyId, row.familyId),
            isNull(refreshTokens.revokedAt),
          ),
        );
      return;
    }
  }

  if (input.sessionId) {
    const [row] = await db
      .select({ familyId: refreshTokens.familyId })
      .from(refreshTokens)
      .where(eq(refreshTokens.id, input.sessionId))
      .limit(1);
    if (row) {
      await db
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(
          and(
            eq(refreshTokens.familyId, row.familyId),
            isNull(refreshTokens.revokedAt),
          ),
        );
    }
  }
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  const db = getDatabase();
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        tokenVersion: sql`${users.tokenVersion} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    await tx
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(
        and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)),
      );
  });
}

export async function authenticateAccessToken(
  token: string,
): Promise<AuthActor> {
  const claims = await verifyAccessToken(token);
  if (!claims) {
    throw new UnauthorizedError(
      "Invalid or expired access token.",
      "invalid_token",
    );
  }

  const db = getDatabase();
  const [session] = await db
    .select({
      id: refreshTokens.id,
      userId: refreshTokens.userId,
      mimicUserId: refreshTokens.mimicUserId,
      mimicTokenVersion: refreshTokens.mimicTokenVersion,
      revokedAt: refreshTokens.revokedAt,
      expiresAt: refreshTokens.expiresAt,
    })
    .from(refreshTokens)
    .where(eq(refreshTokens.id, claims.sid))
    .limit(1);

  if (
    !session ||
    session.userId !== claims.sub ||
    session.revokedAt !== null ||
    session.expiresAt.getTime() <= Date.now()
  ) {
    throw new UnauthorizedError(
      "Session has been revoked or expired.",
      "session_revoked",
    );
  }

  const user = await findActiveUserForAuth(claims.sub);
  if (!user || !user.isActive || user.tokenVersion !== claims.tv) {
    throw new UnauthorizedError(
      "Account is inactive or token was revoked.",
      "token_revoked",
    );
  }

  return resolveSessionActor(
    user,
    session.id,
    session.mimicUserId,
    session.mimicTokenVersion,
  );
}
