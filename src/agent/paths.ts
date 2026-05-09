import path from "node:path";

export const projectRoot = process.cwd();

export function resolveFromRoot(filePath: string): string {
  return path.isAbsolute(filePath) ? filePath : path.resolve(projectRoot, filePath);
}

export function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join(path.posix.sep);
}

export function buildGeneratedTestPath(targetPath: string, output?: string): string {
  if (output) {
    return resolveFromRoot(output);
  }

  const parsed = path.parse(targetPath);
  return path.resolve(projectRoot, "generated-tests", `${parsed.name}.generated.test.ts`);
}

export function buildImportPath(fromTestFile: string, targetPath: string): string {
  const relative = path.relative(path.dirname(fromTestFile), targetPath).replace(/\.ts$/, "");
  const normalized = toPosixPath(relative);
  return normalized.startsWith(".") ? normalized : `./${normalized}`;
}
