import { test, expect } from "@playwright/test";

test.describe("Tailcheck.io v4 3D Aircraft Livery Viewer", () => {
  test("navigates to /3d, switches aircraft models, camera presets, and airline liveries without errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await page.getByRole("link", { name: /3D Livery Viewer/i }).click();
    await expect(page).toHaveURL(/\/3d$/);

    // Default model & Air India livery loaded
    await expect(page.getByText(/AIR INDIA · LIVERY REF VT-JRA/i)).toBeVisible();

    // Switch airline livery to Emirates
    await page.getByRole("button", { name: "Emirates" }).click();
    await expect(page.getByText(/EMIRATES · LIVERY REF A6-EXA/i)).toBeVisible();

    // Switch camera preset
    await page.getByRole("button", { name: "Side Profile" }).click();

    // Switch aircraft model to Dassault Rafale
    await page
      .getByLabel("Select 3D aircraft model")
      .selectOption("dassault-rafale");
    await expect(
      page.getByText(/INDIAN AIR FORCE · LIVERY REF BS-001/i)
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
