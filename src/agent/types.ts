export interface GenerateOptions {
  target: string;
  contract?: string;
  bugs?: string;
  output?: string;
  maxAttempts: number;
  dryRun: boolean;
}

export interface LoadedContext {
  targetPath: string;
  targetSource: string;
  contractPath?: string;
  contractText?: string;
  bugsPath?: string;
  bugsText?: string;
  testImportPath: string;
}

export interface TestGenerationResult {
  outputPath: string;
  attempts: number;
  passed: boolean;
  dryRun: boolean;
}

export interface JestResult {
  passed: boolean;
  output: string;
}
