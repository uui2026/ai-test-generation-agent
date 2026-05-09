import "dotenv/config";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Command } from "commander";
import { generateTests } from "./agent/generator";
import type { GenerateOptions } from "./agent/types";

const execFileAsync = promisify(execFile);

const program = new Command();

program
  .name("ai-test-generation-agent")
  .description("Generate Jest tests from source code, contracts, and historical bug reports.")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate and validate a Jest test file for a TypeScript source file.")
  .requiredOption("-t, --target <path>", "Target TypeScript source file.")
  .option("-c, --contract <path>", "Markdown contract or behavior specification.")
  .option("-b, --bugs <path>", "Markdown historical bug report file.")
  .option("-o, --output <path>", "Output test path. Defaults to generated-tests/<target>.generated.test.ts.")
  .option("-a, --max-attempts <number>", "Maximum generate/repair attempts.", "3")
  .option("--dry-run", "Print the prompt without calling OpenAI.", false)
  .action(async (rawOptions) => {
    const options: GenerateOptions = {
      target: rawOptions.target,
      contract: rawOptions.contract,
      bugs: rawOptions.bugs,
      output: rawOptions.output,
      maxAttempts: Number.parseInt(rawOptions.maxAttempts, 10),
      dryRun: Boolean(rawOptions.dryRun)
    };

    if (!Number.isInteger(options.maxAttempts) || options.maxAttempts < 1) {
      throw new Error("--max-attempts must be a positive integer.");
    }

    const result = await generateTests(options);

    if (result.dryRun) {
      console.log("\nDry run complete. No files were written.");
      return;
    }

    console.log(`\nGenerated test: ${result.outputPath}`);
    console.log(`Attempts: ${result.attempts}`);
    console.log(`Jest status: ${result.passed ? "passed" : "failed"}`);

    if (!result.passed) {
      process.exitCode = 1;
    }
  });

program
  .command("demo")
  .description("Run the built-in sample tests and print an example Agent command.")
  .action(async () => {
    const result = await execFileAsync("npm", ["run", "test:sample"], {
      cwd: process.cwd(),
      maxBuffer: 1024 * 1024 * 5
    });

    console.log(result.stdout);
    console.log("Sample project is ready. To run the Agent with OpenAI:");
    console.log(
      "npm run agent:generate -- --target src/sample-app/order.ts --contract contracts/order.md --bugs bugs/order-bugs.md"
    );
  });

program.parseAsync().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
