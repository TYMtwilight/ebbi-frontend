import { expect, test } from "@playwright/test";

test.describe("/spike（試作のページ）", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/spike");
  });

  test("親の見出しが出る", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "試作：srcdocで表示", exact: true }),
    ).toBeVisible();
  });

  test("ノートのiframeがある", async ({ page }) => {
    await expect(page.getByTitle("ノート")).toBeVisible();
  });

  test("iframeの中にノートの見出しが出る", async ({ page }) => {
    const note = page.getByTitle("ノート").contentFrame();
    await expect(
      note.getByRole("heading", {
        name: "JPA エンティティのマッピング",
        exact: true,
      }),
    ).toBeVisible();
  });
});
