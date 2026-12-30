import { test, expect } from "@playwright/test";

test.describe("Smoke E2E Test", () => {
  test("home page loads unified navbar, search bar, and world radar map", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Tailcheck\.io/);
    await expect(page.locator("header")).toContainText("Tailcheck.io");
    await expect(page.getByLabel("REG or HEX aircraft search")).toBeVisible();
    await expect(page.getByTestId("world-radar-map")).toBeVisible();
  });
});
