import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function writeGeneratedTest(outputPath: string, code: string): Promise<void> {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, ensureTrailingNewline(code), "utf8");
}

function ensureTrailingNewline(value: string): string {
  return value.endsWith("\n") ? value : `${value}\n`;
}
