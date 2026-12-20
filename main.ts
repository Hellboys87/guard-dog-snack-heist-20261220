// World's Worst Guard Dog: The Snack Heist — make.fun image entry.
//
// The artwork is pre-rendered and shipped as entry.png next to this file.
// Rendering at grade time is a trap: the grader image is a slim runtime
// with no system fonts and no guarantee of an image library, and the
// repo itself is mounted read-only. So this program does the one thing
// that always works — it copies the finished PNG into the output dir.
//
// Node standard library only; no dependencies, no network, no fonts.

import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve paths relative to this file, not the caller's working
// directory, so the entry runs correctly from anywhere.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// The grader points MAKEFUN_OUTPUT_DIR at its collection folder;
// fall back to the conventional /output when it is unset.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const destination = join(outputDir, "entry.png");

// Fail loudly and clearly if the pre-rendered artwork is missing or
// empty, rather than letting copyFileSync throw a cryptic ENOENT or
// silently shipping a zero-byte image to the grader.
let sourceSize;
try {
  sourceSize = statSync(source).size;
} catch {
  console.error(`error: source artwork not found at ${source}`);
  process.exit(1);
}
if (sourceSize === 0) {
  console.error(`error: source artwork at ${source} is empty (0 bytes)`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

// Verify the copy landed intact: a truncated write would otherwise
// look like success while handing the grader a corrupt PNG.
const { size } = statSync(destination);
if (size !== sourceSize) {
  console.error(
    `error: copy size mismatch — source ${sourceSize} bytes, ` +
      `destination ${size} bytes at ${destination}`,
  );
  process.exit(1);
}
console.log(`entry.png written to ${destination} (${size} bytes)`);
