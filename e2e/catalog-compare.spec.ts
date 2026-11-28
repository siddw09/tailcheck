import { test, expect } from "@playwright/test";

test.describe("Tailcheck.io v3 Aircraft Directory & Comparison", () => {
  test("navigates to /catalog from sidebar and filters by category, airline, air force, and name", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Search & Compare/i }).click();
    await expect(page).toHaveURL(/\/catalog$/);

    await expect(
      page.getByRole("heading", { name: "Universal Aircraft Directory" })
    ).toBeVisible();

    // Filter by Fighter Jets category
    await page.getByRole("button", { name: "Fighter Jets" }).click();
    await expect(page.getByRole("heading", { name: "Rafale" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "F-35A Lightning II" })
    ).toBeVisible();

    // Filter by Country Air Force = IAF
    await page.getByLabel("Filter by Country Air Force").selectOption("IAF");
    await expect(page.getByRole("heading", { name: "Rafale" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "F-22 Raptor" })
    ).not.toBeVisible();

    // Reset to All + Air Force Global and filter by Airline = Air India
    await page.getByLabel("Filter by Country Air Force").selectOption("");
    await page.getByRole("button", { name: "All" }).click();
    await page.getByLabel("Filter by Airline").selectOption("Air India");
    await expect(
      page.getByRole("heading", { name: "A350-900" })
    ).toBeVisible();
  });

  test("compares cross-body and same-body aircraft on /compare with percentage deltas", async ({
    page,
  }) => {
    await page.goto("/compare?a=airbus-a321neo&b=airbus-a350-900");

    await expect(
      page.getByRole("heading", { name: "Side-by-Side Aircraft Comparison" })
    ).toBeVisible();
    await expect(page.getByText("Cross-Body Comparison")).toBeVisible();
    await expect(page.getByText("+107.5%")).toBeVisible();

    // Switch to Fighters preset (same-body)
    await page.getByRole("button", { name: "Rafale vs F-35A (Fighters)" }).click();
    await expect(page.getByText("Same-Body Comparison")).toBeVisible();
    await expect(page.getByText("1,998 NM")).toBeVisible();
    await expect(page.getByText("1,200 NM")).toBeVisible();
  });
});
