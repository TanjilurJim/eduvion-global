import { spawnSync } from "node:child_process";
import { openSync, closeSync, mkdirSync, readFileSync } from "node:fs";

// Keep successful agent runs concise and retain the full diagnostic output locally.
mkdirSync(".verification", { recursive: true });
const checks = ["lint", "typecheck", "test"];
if (!process.argv.includes("--quick")) checks.push("build", "test:e2e");
for (const check of checks) {
  const path = ".verification/" + check.replace(":", "-") + ".log";
  const log = openSync(path, "w");
  const result = spawnSync("npm", ["run", "--silent", check], {
    stdio: ["ignore", log, log],
    env: { ...process.env, NO_COLOR: "1", NEXT_TELEMETRY_DISABLED: "1" },
  });
  closeSync(log);
  const lines = readFileSync(path, "utf8").trim().split("\n");
  if (result.status !== 0) {
    console.error(
      "FAIL",
      check,
      path,
      result.error?.message ?? "",
      lines.slice(-32).join("\n").slice(-3500),
    );
    process.exit(1);
  }
  console.log(
    "PASS",
    check,
    lines
      .find((line) => /\d+ passed/.test(line) && !line.includes("Files"))
      ?.trim() ?? "",
  );
}
