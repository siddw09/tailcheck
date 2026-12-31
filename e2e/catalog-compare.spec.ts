import { test, expect } from "@playwright/test";

test.describe("Tailcheck.io v3 Aircraft Directory & Comparison", () => {
  test("navigates to /catalog and filters across expanded categories and search", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "Search & Compare" })
      .click();
    await expect(page).toHaveURL(/\/catalog$/);

    await expect(
      page.getByRole("heading", { name: "Universal Aircraft Directory" })
    ).toBeVisible();

    // Filter by Fighter Jets
    await page.getByRole("button", { name: "Fighter Jets" }).click();
    await expect(
      page.getByRole("heading", { name: /Dassault Rafale/i })
    ).toBeVisible();

    // Filter by Helicopters
    await page.getByRole("button", { name: "Helicopters" }).click();
    await expect(
      page.getByRole("heading", { name: /AH-64E Apache/i })
    ).toBeVisible();

    // Filter by Commercial -> Wide-Body
    await page.getByRole("button", { name: "Commercial" }).click();
    await page.getByRole("button", { name: "Wide-Body" }).click();
    await expect(
      page.getByRole("heading", { name: /A350-900/i })
    ).toBeVisible();
  });

  test("compares cross-body and same-body aircraft on /compare with images and deltas", async ({
    page,
  }) => {
    await page.goto("/compare?a=a321neo&b=a350-900");

    await expect(
      page.getByRole("heading", { name: "Side-by-Side Aircraft Comparison" })
    ).toBeVisible();
    await expect(page.getByText("Cross-Body Comparison")).toBeVisible();
    await expect(page.getByText("+107.5%")).toBeVisible();
    await expect(page.getByText("Overview & Attributes")).toBeVisible();

    // Switch to Fighters preset (same-body)
    await page.getByRole("button", { name: "Rafale vs F-35 (Fighters)" }).click();
    await expect(page.getByText("Same-Body Comparison")).toBeVisible();
    await expect(page.getByText("1,998 NM")).toBeVisible();
    await expect(page.getByText("1,200 NM")).toBeVisible();
  });
});
