import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

run("node", ["./scripts/extract-dmg.mjs"]);
run("node", ["./scripts/sync-upstream.mjs"]);
run("node", ["./scripts/fetch-linux-binaries.mjs"]);
run("node", ["./scripts/generate-icons.mjs"]);
run("npx", ["electron-builder", "install-app-deps"]);

console.log("Prepared the Linux build workspace.");

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: "inherit"
  });

  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(" ")}`);
  }
}
