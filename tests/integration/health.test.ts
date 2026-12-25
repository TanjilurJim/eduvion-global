import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/health/route";
import { checkDatabase } from "@/infrastructure/database";
// Stub external boundaries so failures never touch a real database or need credentials.
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/infrastructure/database", () => ({ checkDatabase: vi.fn() }));

// Verify both response contracts, including the absence of internal error details.
it.each([200, 503])("readiness returns %i without caching", async (status) => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  if (status === 503)
    vi.mocked(checkDatabase).mockRejectedValueOnce(new Error("private detail"));
  const response = await GET();
  expect(response.status).toBe(status);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({
    status: status === 200 ? "healthy" : "unhealthy",
  });
  expect(JSON.stringify(log.mock.calls)).not.toContain("private detail");
});
