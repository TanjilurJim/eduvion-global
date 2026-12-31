import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActor } from "@/modules/users/authorization";
import { ForbiddenError, UnauthorizedError } from "@/shared/errors";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, connection: async () => undefined };
});

const mocks = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  updateSetting: vi.fn(),
  restoreArchive: vi.fn(),
  deleteArchiveForever: vi.fn(),
  listNavigation: vi.fn(),
}));

vi.mock("@/modules/auth/guard", () => ({ requireAuth: mocks.requireAuth }));
vi.mock("@/modules/cms/service", () => ({
  updateSetting: mocks.updateSetting,
  restoreArchive: mocks.restoreArchive,
  deleteArchiveForever: mocks.deleteArchiveForever,
  listNavigation: mocks.listNavigation,
}));

import { PATCH as settingPatch } from "@/app/api/admin/cms/settings/[key]/route";
import { POST as restorePost } from "@/app/api/admin/cms/archives/[id]/restore/route";
import { DELETE as archiveDelete } from "@/app/api/admin/cms/archives/[id]/route";
import { GET as navGet } from "@/app/api/admin/cms/navigation/route";

const actor: AuthActor = {
  id: "00000000-0000-4000-8000-000000000001",
  name: "Super Admin",
  email: "admin@eduvion.test",
  isActive: true,
  tokenVersion: 1,
  sessionId: "00000000-0000-4000-8000-000000000002",
  isSuperAdmin: true,
  roles: [],
  permissions: [],
};

describe("CMS API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated navigation reads with 401", async () => {
    mocks.requireAuth.mockRejectedValue(new UnauthorizedError());
    const res = await navGet(new Request("http://localhost:3000/api/admin/cms/navigation"));
    expect(res.status).toBe(401);
  });

  it("allows updating site settings for authorized editors", async () => {
    mocks.requireAuth.mockResolvedValue(actor);
    mocks.updateSetting.mockResolvedValue({
      id: "00000000-0000-4000-8000-000000000010",
      key: "branding",
      value: { siteName: "Eduvion Global" },
    });

    const req = new Request("http://localhost:3000/api/admin/cms/settings/branding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: { siteName: "Eduvion Global" } }),
    });

    const res = await settingPatch(req, { params: Promise.resolve({ key: "branding" }) });
    expect(res.status).toBe(200);
    expect(mocks.updateSetting).toHaveBeenCalledWith(actor, "branding", {
      siteName: "Eduvion Global",
    });
  });

  it("enforces cms.delete_forever when deleting archive snapshots permanently", async () => {
    mocks.requireAuth.mockResolvedValue(actor);
    mocks.deleteArchiveForever.mockRejectedValue(
      new ForbiddenError("Missing required permission: cms.delete_forever"),
    );

    const req = new Request(
      "http://localhost:3000/api/admin/cms/archives/00000000-0000-4000-8000-000000000099",
      { method: "DELETE" },
    );

    const res = await archiveDelete(req, {
      params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000099" }),
    });
    expect(res.status).toBe(403);
  });

  it("restores an archived snapshot", async () => {
    mocks.requireAuth.mockResolvedValue(actor);
    mocks.restoreArchive.mockResolvedValue(undefined);

    const req = new Request(
      "http://localhost:3000/api/admin/cms/archives/00000000-0000-4000-8000-000000000099/restore",
      { method: "POST" },
    );

    const res = await restorePost(req, {
      params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000099" }),
    });
    expect(res.status).toBe(200);
    expect(mocks.restoreArchive).toHaveBeenCalledTimes(1);
  });
});
