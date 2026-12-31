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
    // ButtonとConfirmDialogは、処理の失敗をそのまま外へ流す。失敗を試すテストのエラーだけを無視する
    // 全部のテストに効くので、ほかのテストではこれらの文を使わない
    onUnhandledError(error) {
      if (error.message === "テスト用の失敗") return false;
      if (error.message === "ダイアログのテスト用の失敗") return false;
    },
  },
});
