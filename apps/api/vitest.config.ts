import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.spec.ts"],
    globals: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/core/middleware/**/*.ts", "src/core/security/**/*.ts", "src/modules/auth/**/*.ts", "src/modules/admin/**/*.ts"],
      thresholds: {
        lines: 65,
        functions: 65,
        branches: 60,
        statements: 65
      }
    }
  }
});
