import assert from "node:assert/strict";

const [origin = "http://127.0.0.1:3000", expected = "healthy"] = process.argv.slice(2);
assert.ok(["healthy", "unhealthy"].includes(expected));
const response = await fetch(new URL("/api/health", origin), {
  signal: AbortSignal.timeout(10000),
  redirect: "error",
});
assert.equal(response.status, expected === "healthy" ? 200 : 503);
assert.match(response.headers.get("cache-control") ?? "", /no-store/);
assert.deepEqual(await response.json(), { status: expected });
console.log(`Health check passed (${response.status}, ${expected}).`);
