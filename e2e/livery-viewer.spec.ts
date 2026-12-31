import { test, expect } from "@playwright/test";

test.describe("Tailcheck.io v4 3D Aircraft Livery Viewer", () => {
  test("navigates to /3d, switches real glb models, camera presets, and airline liveries without errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: /3D Liveries/i })
      .click();
    await expect(page).toHaveURL(/\/3d$/);

    // Default model (A350-900) & Air India Vista livery loaded
    await expect(page.getByText(/AIR INDIA · LIVERY REF VT-JRA/i)).toBeVisible();
    await expect(page.getByText(/amvlab \(CC BY 4\.0\)/i)).toBeVisible();

    // Switch airline livery to Emirates
    await page.getByRole("button", { name: "Emirates" }).click();
    await expect(page.getByText(/EMIRATES · LIVERY REF A6-EXA/i)).toBeVisible();

    // Switch camera preset & studio toggles
    await page.getByRole("button", { name: "Side Profile" }).click();
    await page.getByLabel("Toggle wireframe").click();
    await page.getByLabel("Toggle studio lighting").click();

    // Switch to Airbus A320neo via grouped category dropdown
    await page.getByLabel("Select 3D aircraft model").click();
    await expect(page.getByText("Fighter Jets", { exact: true })).toBeVisible();
    await expect(page.getByText("Narrow-Body", { exact: true })).toBeVisible();
    await expect(page.getByText("Wide-Body", { exact: true })).toBeVisible();
    await page.getByRole("option", { name: /Airbus A320neo/i }).click();
    await expect(page.getByText(/INDIGO · LIVERY REF VT-IXF/i)).toBeVisible();

    // Switch to Boeing 777-300ER
    await page.getByLabel("Select 3D aircraft model").click();
    await page.getByRole("option", { name: /Boeing 777-300ER/i }).click();
    await expect(page.getByText(/EMIRATES · LIVERY REF A6-EGO/i)).toBeVisible();

    // Switch aircraft model to Dassault Rafale
    await page.getByLabel("Select 3D aircraft model").click();
    await page.getByRole("option", { name: /Dassault Rafale/i }).click();
    await expect(
      page.getByText(/INDIAN AIR FORCE · LIVERY REF BS-001/i)
    ).toBeVisible();

    await page
      .getByRole("button", { name: "French Air and Space Force" })
      .click();
    await expect(
      page.getByText(/FRENCH AIR AND SPACE FORCE · LIVERY REF F-RAFA/i)
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
