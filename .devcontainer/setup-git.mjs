import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

// Limit Git changes to Docker's Windows drive mounts. Native Linux mounts keep their own settings.
const windowsMount = readFileSync("/proc/self/mountinfo", "utf8")
  .split("\n")
  .some((line) => line.split(" ")[4] === "/app" && line.includes("aname=drvfs;"));

if (windowsMount && statSync("/app/.git", { throwIfNoEntry: false })?.isDirectory()) {
  // Trust only this workspace when Windows reports a different owner. Preserve other trusted paths.
  if (["/app", "/app/.git"].some((path) => statSync(path).uid !== process.getuid())) {
    execFileSync("git", ["config", "--global", "--fixed-value", "--replace-all", "safe.directory", "/app", "/app"]);
  }

  // Match Windows checkout conversion only for LF-indexed text checked out as CRLF.
  // An explicit Git preference takes precedence, even if that leaves line-ending differences.
  const eol = execFileSync("git", ["ls-files", "--eol", "--", ".devcontainer/devcontainer.json"], { encoding: "utf8" });
  const config = execFileSync("git", ["config", "--name-only", "--list"], { encoding: "utf8" });
  if (/^i\/lf\s+w\/crlf\s/.test(eol) && !/^core\.(autocrlf|eol)$/im.test(config)) {
    execFileSync("git", ["config", "--global", "core.autocrlf", "true"]);
  }
}
