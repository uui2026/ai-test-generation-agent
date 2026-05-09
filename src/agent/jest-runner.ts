import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { JestResult } from "./types";

const execFileAsync = promisify(execFile);

export async function runJest(testPath: string): Promise<JestResult> {
  try {
    const result = await execFileAsync("npx", ["jest", testPath, "--runInBand", "--no-cache", "--watchman=false"], {
      cwd: process.cwd(),
      maxBuffer: 1024 * 1024 * 5
    });

    return {
      passed: true,
      output: `${result.stdout}\n${result.stderr}`.trim()
    };
  } catch (error) {
    const execError = error as {
      stdout?: string;
      stderr?: string;
      message?: string;
    };

    return {
      passed: false,
      output: [execError.stdout, execError.stderr, execError.message].filter(Boolean).join("\n")
    };
  }
}
