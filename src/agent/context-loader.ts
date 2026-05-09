import { readFile } from "node:fs/promises";
import { buildGeneratedTestPath, buildImportPath, resolveFromRoot } from "./paths";
import type { GenerateOptions, LoadedContext } from "./types";

export async function loadContext(options: GenerateOptions): Promise<LoadedContext> {
  const targetPath = resolveFromRoot(options.target);
  const outputPath = buildGeneratedTestPath(targetPath, options.output);
  const targetSource = await readFile(targetPath, "utf8");
  const contractPath = options.contract ? resolveFromRoot(options.contract) : undefined;
  const bugsPath = options.bugs ? resolveFromRoot(options.bugs) : undefined;

  const [contractText, bugsText] = await Promise.all([
    contractPath ? readFile(contractPath, "utf8") : Promise.resolve(undefined),
    bugsPath ? readFile(bugsPath, "utf8") : Promise.resolve(undefined)
  ]);

  return {
    targetPath,
    targetSource,
    contractPath,
    contractText,
    bugsPath,
    bugsText,
    testImportPath: buildImportPath(outputPath, targetPath)
  };
}
