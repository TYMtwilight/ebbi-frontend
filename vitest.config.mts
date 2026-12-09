import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    env: { TZ: "Asia/Tokyo" },
    include: ["__tests__/**/*.test.{ts,tsx}"],
  },
});
