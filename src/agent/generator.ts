import { readFile } from "node:fs/promises";
import { loadContext } from "./context-loader";
import { runJest } from "./jest-runner";
import { OpenAiTestClient } from "./openai-client";
import { buildGeneratedTestPath } from "./paths";
import { buildInitialPrompt, buildRepairPrompt } from "./prompt-builder";
import { writeGeneratedTest } from "./test-writer";
import type { GenerateOptions, TestGenerationResult } from "./types";

export async function generateTests(options: GenerateOptions): Promise<TestGenerationResult> {
  const context = await loadContext(options);
  const outputPath = buildGeneratedTestPath(context.targetPath, options.output);
  const initialPrompt = buildInitialPrompt(context);

  if (options.dryRun) {
    console.log(initialPrompt);
    return {
      outputPath,
      attempts: 0,
      passed: false,
      dryRun: true
    };
  }

  const client = new OpenAiTestClient();
  let prompt = initialPrompt;
  let testCode = "";

  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    console.log(`Attempt ${attempt}: requesting Jest tests from OpenAI...`);
    testCode = await client.generateTestCode(prompt);
    await writeGeneratedTest(outputPath, testCode);

    console.log(`Attempt ${attempt}: running Jest for ${outputPath}...`);
    const jestResult = await runJest(outputPath);

    if (jestResult.passed) {
      return {
        outputPath,
        attempts: attempt,
        passed: true,
        dryRun: false
      };
    }

    console.log(`Attempt ${attempt}: Jest failed, preparing repair prompt.`);
    const latestTestCode = await readFile(outputPath, "utf8");
    prompt = buildRepairPrompt({
      previousTestCode: latestTestCode,
      jestOutput: jestResult.output,
      context
    });
  }

  return {
    outputPath,
    attempts: options.maxAttempts,
    passed: false,
    dryRun: false
  };
}
