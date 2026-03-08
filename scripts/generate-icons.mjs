import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const sourceIcon = path.join(projectRoot, "work", "app.asar.extracted", "webview", "assets", "app-D0g8sCle.png");
const outputRoot = path.join(projectRoot, "build", "icons", "png");
const sizes = [16, 24, 32, 48, 64, 128, 256, 512];

if (!existsSync(sourceIcon)) {
  throw new Error("Missing upstream icon asset. Run npm run extract:dmg first.");
}

await mkdir(outputRoot, { recursive: true });

const convertBinary = resolveBinary(["magick", "convert"]);

for (const size of sizes) {
  const outputPath = path.join(outputRoot, `${size}x${size}.png`);
  const args =
    convertBinary === "magick"
      ? [sourceIcon, "-resize", `${size}x${size}`, outputPath]
      : [sourceIcon, "-resize", `${size}x${size}`, outputPath];

  run(convertBinary, args, projectRoot);
}

console.log(`Generated Linux icon sizes in ${outputRoot}`);

function resolveBinary(candidates) {
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ["-version"], {
      cwd: projectRoot,
      encoding: "utf8"
    });

    if (result.status === 0) {
      return candidate;
    }
  }

  throw new Error("Unable to find ImageMagick (magick/convert) to generate icons.");
}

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
