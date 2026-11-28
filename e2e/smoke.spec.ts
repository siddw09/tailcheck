import { test, expect } from "@playwright/test";

test.describe("Smoke E2E Test", () => {
  test("home page loads with brand title and hero headline", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Tailcheck\.io/);
    await expect(page.locator("header")).toContainText("Tailcheck.io");
    await expect(page.locator("h1")).toContainText(
      "Search, decode, and compare every aircraft."
    );
  });
});
