import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
// Run pure tests in Node and opt into jsdom only for React tests.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    maxWorkers: 2,
    restoreMocks: true,
    reporters: ["dot"],
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "html"],
      include: ["src/**/*.{ts,tsx}"],
    },
  },
});
