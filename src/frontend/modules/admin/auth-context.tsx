"use client";

import { Toaster, toast } from "sonner";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface AdminRoleSummary {
  id: string;
  slug: string;
  name: string;
  isSuperAdmin: boolean;
}

export interface AdminActor {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  isSuperAdmin: boolean;
  mimickedBy?: { id: string; name: string };
  roles: AdminRoleSummary[];
  permissions: string[];
}

type Session = { accessToken: string; user: AdminActor };
type Profile = Pick<AdminActor, "name" | "email">;

interface AdminAuthContextValue {
  switchAccount: (userId: string | null) => Promise<void>;
  saveAccount: (input: Record<string, string>) => Promise<void>;
  actor: AdminActor | null;
  isLoading: boolean;
  can: (permission: string) => boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

// Derive standard CRUD notices centrally so new directory actions receive feedback automatically.
function directoryMessage(path: string, method: string) {
  if (path.endsWith("/revoke-sessions")) return "All active sessions revoked.";
  if (path.endsWith("/restore")) return "Archived snapshot restored.";
  if (path.startsWith("/api/admin/cms/media")) return "Media uploaded successfully.";
  if (path.startsWith("/api/admin/cms/")) {
    const resource = path.split("/")[4];
    const label =
      (
        {
          settings: "Site setting",
          pages: "Page",
          navigation: "Navigation item",
          hero: "Hero banner",
          sections: "Section",
          archives: "Archive entry",
        } as Record<string, string>
      )[resource] ?? "Content";
    const action =
      method === "POST"
        ? "created"
        : method === "DELETE"
          ? resource === "archives"
            ? "deleted permanently"
            : "archived and removed"
          : "updated (previous version archived)";
    return `${label} ${action}.`;
  }
  const resource = path.split("/")[3];
  const label =
    (
      { users: "User", roles: "Role", permissions: "Permission" } as Record<
        string,
        string
      >
    )[resource] ?? "Record";
  const action =
    method === "POST" ? "created" : method === "DELETE" ? "deleted" : "updated";
  return `${label} ${action} successfully.`;
}

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  // Keep the short-lived access token strictly in memory (never localStorage).
  const accessTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<Session | null> | null>(null);
  const [actor, setActor] = useState<AdminActor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async (): Promise<Session | null> => {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;

    const promise = (async () => {
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          credentials: "same-origin",
          headers: { "X-Client-Type": "web" },
        });
        if (!res.ok) {
          accessTokenRef.current = null;
          setActor(null);
          return null;
        }
        const data = (await res.json()) as {
          accessToken: string;
          user: AdminActor;
        };
        accessTokenRef.current = data.accessToken;
        setActor(data.user);
        return data;
      } catch {
        accessTokenRef.current = null;
        setActor(null);
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, []);

  useEffect(() => {
    let active = true;
    void refreshSession().finally(() => {
      if (active) setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Type": "web",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      accessToken?: string;
      user?: AdminActor;
      error?: string;
    };

    if (!res.ok || !data.accessToken || !data.user) {
      throw new Error(data.error ?? "Sign in failed.");
    }

    accessTokenRef.current = data.accessToken;
    setActor(data.user);
    toast.success("Signed in successfully.");
  }, []);

  const logout = useCallback(async () => {
    const token = accessTokenRef.current;
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!response.ok) throw new Error();
      toast.dismiss();
      toast.success("Signed out successfully.");
    } catch {
      toast.error("Sign out failed. Please try again.");
      return;
    }
    accessTokenRef.current = null;
    setActor(null);
  }, []);

  const actorId = actor?.id;
  const ownerId = actor?.mimickedBy?.id;
  const apiFetch = useCallback(
    async <T = unknown,>(path: string, init: RequestInit = {}): Promise<T> => {
      const perform = async (token: string | null) => {
        const headers = new Headers(init.headers);
        if (
          init.body &&
          !(init.body instanceof FormData) &&
          !headers.has("Content-Type")
        ) {
          headers.set("Content-Type", "application/json");
        }
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
        return fetch(path, {
          ...init,
          headers,
          credentials: "same-origin",
        });
      };

      // Report each deliberate write once, after any token renewal. Background reads stay silent.
      const method = init.method?.toUpperCase() ?? "GET";
      const writing = !["GET", "HEAD", "OPTIONS"].includes(method);
      try {
        let res = await perform(accessTokenRef.current);
        if (res.status === 401) {
          // Another tab may have switched identities. Never replay a write as a different user.
          const next = await refreshSession();
          if (
            next &&
            next.user.id === actorId &&
            next.user.mimickedBy?.id === ownerId
          ) {
            res = await perform(next.accessToken);
          }
        }

        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error ?? `Request failed (${res.status})`);
        }
        if (writing && path.startsWith("/api/admin/")) {
          toast.success(directoryMessage(path, method));
        }
        return payload as T;
      } catch (error) {
        if (writing)
          toast.error(
            error instanceof Error ? error.message : "Action failed.",
          );
        throw error;
      }
    },
    [refreshSession, actorId, ownerId],
  );

  // Replace the in-memory credentials together so menus and requests share one identity.
  const switchAccount = useCallback(
    async (userId: string | null) => {
      const session = await apiFetch<Session>(
        "/api/auth/mimic",
        userId
          ? { method: "POST", body: JSON.stringify({ userId }) }
          : { method: "DELETE" },
      );
      accessTokenRef.current = session.accessToken;
      setActor(session.user);
      toast.dismiss();
      toast.success(
        userId
          ? `Mimicking ${session.user.name}.`
          : "Returned to your account.",
      );
    },
    [apiFetch],
  );

  // Reflect the verified profile immediately. A password change has already ended all sessions.
  const saveAccount = useCallback(
    async (input: Record<string, string>) => {
      const { profile } = await apiFetch<{ profile: Profile }>("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
      if ("newPassword" in input) {
        accessTokenRef.current = null;
        toast.dismiss();
        toast.success("Password changed. Sign in with your new password.");
        setActor(null);
      } else {
        toast.success("Profile updated successfully.");
        setActor((current) => current && { ...current, ...profile });
      }
    },
    [apiFetch],
  );

  const can = useCallback(
    (permission: string) => {
      if (!actor || !actor.isActive) return false;
      if (actor.isSuperAdmin) return true;
      return actor.permissions.includes(permission);
    },
    [actor],
  );

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      actor,
      isLoading,
      can,
      login,
      logout,
      apiFetch,
      switchAccount,
      saveAccount,
    }),
    [
      actor,
      isLoading,
      can,
      login,
      logout,
      apiFetch,
      switchAccount,
      saveAccount,
    ],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
      {/* Keep one notification region mounted through login, redirects and account changes. */}
      <Toaster
        position="top-right"
        offset={{ top: 76, right: 24 }}
        mobileOffset={{ top: 76, right: 12, left: 12 }}
        duration={3000}
        richColors
        closeButton
      />
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }
  return context;
}
