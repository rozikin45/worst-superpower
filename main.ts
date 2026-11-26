import { randomUUID } from "node:crypto";
import { rename, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ENTRY_LINE =
  "I can hear what my plants are thinking. They are thinking about water. Always water.";

// Gate limit from the competition RULES: entry must be 1 to 140 characters.
const MAX_CHARS = 140;

const OUTPUT_PATH = "/output/entry.txt";

async function main(): Promise<void> {
  const outputDir = dirname(OUTPUT_PATH);
  const tmpPath = join(outputDir, `.entry-${randomUUID()}.tmp`);
  await writeFile(tmpPath, ENTRY_LINE, "utf8");
  await rename(tmpPath, OUTPUT_PATH);

  const written = await readFile(OUTPUT_PATH, "utf8");
  if (written !== ENTRY_LINE) {
    throw new Error("[byte-equality] output differs from entry line");
  }
  if (written.length < 1 || written.length > MAX_CHARS) {
    throw new Error(
      `[length] entry is ${written.length} chars, must be 1-${MAX_CHARS}`,
    );
  }
  if (written.includes("\n")) {
    throw new Error("[single-line] entry contains a newline");
  }
  if (written.trim().length === 0) {
    throw new Error("[non-whitespace] entry is only whitespace");
  }
  for (const ch of written) {
    if (ch.charCodeAt(0) < 0x20) {
      throw new Error(
        `[control-character] entry contains U+${ch
          .charCodeAt(0)
          .toString(16)
          .padStart(4, "0")}`,
      );
    }
  }
}

await main();
