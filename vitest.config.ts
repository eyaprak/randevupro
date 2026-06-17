import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
    // Testler ayni gercek Postgres'e karsi kostugu icin dosyalar sirayla calisir
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
