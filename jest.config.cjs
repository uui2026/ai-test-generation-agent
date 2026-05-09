/** @type {import('jest').Config} Jest 配置 */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.ts", "**/generated-tests/**/*.test.ts"],
  moduleFileExtensions: ["ts", "js", "json"],
  clearMocks: true,
  watchman: false,
  collectCoverageFrom: ["src/sample-app/**/*.ts", "!src/sample-app/__tests__/**"]
};
