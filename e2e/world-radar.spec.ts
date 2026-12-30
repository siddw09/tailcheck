import { test, expect } from "@playwright/test";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

test.describe("Unified World Radar & Lookup on /", () => {
  test("selects a live aircraft card in-page without rerouting and restores feed on close", async ({
    page,
  }) => {
    await page.route("**/_next/image*", (route) =>
      route.fulfill({ status: 200, contentType: "image/png", body: TINY_PNG })
    );

    await page.goto("/");
    await expect(page.getByRole("button", { name: "Refresh" })).toBeVisible();

    // Fixture feed card (4010EE / EZY123)
    const card = page.getByTestId("feed-card-4010EE");
    await expect(card).toBeVisible();
    await card.click();

    // Stays on / (zero rerouting) and opens right-side info panel
    await expect(page).toHaveURL(/\/$/);
    const panel = page.getByTestId("selected-aircraft-panel");
    await expect(panel).toBeVisible();
    await expect(panel.getByText("EZY123")).toBeVisible();
    await expect(panel.getByText("G-EZBZ")).toBeVisible();
    await expect(panel.getByText("4010EE")).toBeVisible();
    await expect(panel.getByText(/London Heathrow/i)).toBeVisible();

    // Close panel restores default live feed list
    await panel.getByRole("button", { name: /Back to Live Feed/i }).click();
    await expect(page.getByTestId("selected-aircraft-panel")).not.toBeVisible();
    await expect(page.getByTestId("feed-card-4010EE")).toBeVisible();
  });
});
