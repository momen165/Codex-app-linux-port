import { existsSync } from "node:fs";
import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { extractAll } from "@electron/asar";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const workRoot = path.join(projectRoot, "work");
const dmgExtractRoot = path.join(workRoot, "dmg");
const asarExtractRoot = path.join(workRoot, "app.asar.extracted");

const dmgCandidates = [
  process.env.CODEX_DMG_PATH,
  path.join(projectRoot, "codex.dmg"),
  path.join(projectRoot, "Codex.dmg")
].filter(Boolean);

const dmgPath = dmgCandidates.find((candidate) => existsSync(candidate));

if (!dmgPath) {
  throw new Error("Unable to locate codex.dmg or Codex.dmg in the project root.");
}

run("7z", ["x", "-y", dmgPath, `-o${dmgExtractRoot}`], projectRoot);

const appAsarPath = path.join(
  dmgExtractRoot,
  "Codex Installer",
  "Codex.app",
  "Contents",
  "Resources",
  "app.asar"
);

if (!existsSync(appAsarPath)) {
  throw new Error(`Missing extracted app.asar at ${appAsarPath}`);
}

await rm(asarExtractRoot, { recursive: true, force: true });
await mkdir(asarExtractRoot, { recursive: true });
await extractAll(appAsarPath, asarExtractRoot);

const unpackedSource = path.join(
  dmgExtractRoot,
  "Codex Installer",
  "Codex.app",
  "Contents",
  "Resources",
  "app.asar.unpacked"
);
const unpackedTarget = path.join(workRoot, "app.asar.unpacked");

if (existsSync(unpackedSource)) {
  await rm(unpackedTarget, { recursive: true, force: true });
  await cp(unpackedSource, unpackedTarget, { recursive: true });
}

console.log(`Extracted DMG from ${dmgPath}`);
console.log(`Reusable upstream assets are under ${asarExtractRoot}`);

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
