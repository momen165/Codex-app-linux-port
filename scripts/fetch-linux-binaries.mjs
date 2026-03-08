import { existsSync } from "node:fs";
import { chmod, cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const workRoot = path.join(projectRoot, "work", "npm-codex");
const vendorRoot = path.join(projectRoot, "vendor", "linux-x64");
const codexPackageVersion = "0.111.0-linux-x64";
const tarballName = `openai-codex-${codexPackageVersion}.tgz`;

await mkdir(workRoot, { recursive: true });
await mkdir(vendorRoot, { recursive: true });

if (!existsSync(path.join(workRoot, tarballName))) {
  run("npm", ["pack", `@openai/codex@${codexPackageVersion}`], workRoot);
}

await rm(path.join(workRoot, "package"), { recursive: true, force: true });
run("tar", ["-xzf", tarballName], workRoot);

const packageRoot = path.join(workRoot, "package", "vendor", "x86_64-unknown-linux-musl");
const codexSource = path.join(packageRoot, "codex", "codex");
const rgSource = path.join(packageRoot, "path", "rg");

if (!existsSync(codexSource) || !existsSync(rgSource)) {
  throw new Error("The Linux codex package did not contain the expected codex/rg binaries.");
}

await cp(codexSource, path.join(vendorRoot, "codex"));
await cp(rgSource, path.join(vendorRoot, "rg"));
await chmod(path.join(vendorRoot, "codex"), 0o755);
await chmod(path.join(vendorRoot, "rg"), 0o755);

console.log(`Vendored Linux binaries from @openai/codex@${codexPackageVersion}.`);

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: "inherit"
  });

  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(" ")}`);
  }
}
