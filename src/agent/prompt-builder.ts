import path from "node:path";
import type { LoadedContext } from "./types";

export function buildInitialPrompt(context: LoadedContext): string {
  return [
    "You are a senior TypeScript test engineer.",
    "Generate a Jest test file for the target module.",
    "",
    "Requirements:",
    "- Return only TypeScript test code, no markdown fences.",
    "- Use Jest's describe/it/expect APIs.",
    "- Import from the provided import path.",
    "- Cover core behavior, edge cases, and historical bugs.",
    "- Prefer deterministic tests with explicit expected values.",
    "- Do not mock the target module.",
    "",
    `Target file: ${path.basename(context.targetPath)}`,
    `Import path to use from the generated test file: ${context.testImportPath}`,
    "",
    "Target source:",
    "```ts",
    context.targetSource,
    "```",
    "",
    "Interface contract:",
    context.contractText ?? "No contract was provided.",
    "",
    "Historical bug reports:",
    context.bugsText ?? "No historical bug reports were provided."
  ].join("\n");
}

export function buildRepairPrompt(args: {
  previousTestCode: string;
  jestOutput: string;
  context: LoadedContext;
}): string {
  return [
    "The generated Jest test file failed.",
    "Fix the test file so it compiles and verifies the intended behavior.",
    "",
    "Rules:",
    "- Return only the complete corrected TypeScript test file.",
    "- Keep imports valid.",
    "- Do not change production code.",
    "",
    `Import path to use: ${args.context.testImportPath}`,
    "",
    "Previous test code:",
    "```ts",
    args.previousTestCode,
    "```",
    "",
    "Jest output:",
    "```text",
    args.jestOutput.slice(-6000),
    "```"
  ].join("\n");
}
