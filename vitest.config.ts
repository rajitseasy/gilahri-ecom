import { defineConfig } from "vitest/config";
import path from "path";

const templateRoot = path.resolve(import.meta.dirname);

export default defineConfig({
  root: templateRoot,
  resolve: {
    alias: {
      "@": path.resolve(templateRoot, "client", "src"),
      "@shared": path.resolve(templateRoot, "shared"),
      "@assets": path.resolve(templateRoot, "attached_assets"),
      "@/_core": path.resolve(templateRoot, "client", "src", "_core"),
    },
  },
  test: {
    // Run all tests in a single pool; environment is overridden per-file via @vitest-environment docblock
    environment: "node",
    include: [
      "server/**/*.test.ts",
      "server/**/*.spec.ts",
      "client/**/*.test.tsx",
      "client/**/*.spec.tsx",
      "client/**/*.test.ts",
    ],
    setupFiles: ["client/src/test-setup.ts"],
    globals: true,
    environmentMatchGlobs: [
      ["client/**/*.test.tsx", "jsdom"],
      ["client/**/*.test.ts", "jsdom"],
    ],
  },
});
