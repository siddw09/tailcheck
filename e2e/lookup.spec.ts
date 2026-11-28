import { test, expect } from "@playwright/test";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

test.describe("Tailcheck.io v1 Lookup Flow", () => {
  test("home page renders shell, hero showcase, search bar, and sample chips", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Tailcheck\.io/);
    await expect(
      page.getByRole("heading", {
        name: /Search, decode, and compare every aircraft\./i,
      })
    ).toBeVisible();

    // Sidebar items & v1/v2-v4 lock
    await expect(page.getByText("Tail & Hex Lookup")).toBeVisible();
    await expect(page.getByText("Live Radar Tracker")).toBeVisible();
    await expect(page.getByText("OPEN ACCESS · NO LOGIN")).toBeVisible();

    // 4 sample chips
    for (const chip of ["VT-JRA", "G-EZBZ", "AE01CE", "40621D"]) {
      await expect(page.getByRole("link", { name: new RegExp(chip) })).toBeVisible();
    }
  });

  test("submitting a valid registration navigates to /aircraft/G-EZBZ and renders photo attribution", async ({
    page,
  }) => {
    await page.route("**/_next/image*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        body: TINY_PNG,
      })
    );

    await page.goto("/");
    const input = page.getByLabel("Aircraft registration or ICAO24 hex code");
    await input.fill("  g-ezbz ");
    await page.getByRole("button", { name: "Lookup" }).click();

    await expect(page).toHaveURL(/\/aircraft\/G-EZBZ$/);
    await expect(page.getByRole("heading", { name: "G-EZBZ" })).toBeVisible();
    await expect(page.getByText("easyJet Airline")).toBeVisible();
    await expect(page.getByText("Airbus A319 111")).toBeVisible();

    const attributionLink = page.getByRole("link", {
      name: /Photo © John Doe/i,
    });
    await expect(attributionLink).toBeVisible();
    await expect(attributionLink).toHaveAttribute(
      "href",
      "https://www.planespotters.net/photo/12345"
    );
  });

  test("unlisted military hex renders Military / Unlisted fallback card", async ({
    page,
  }) => {
    await page.goto("/aircraft/ae01ce");

    await expect(
      page.getByText("Military / Unlisted Airframe Block Match")
    ).toBeVisible();
    await expect(page.getByText("USAF / US Military").first()).toBeVisible();
    await expect(page.getByText("Military / State")).toBeVisible();
    await expect(
      page.getByText("No spotter photo available yet")
    ).toBeVisible();
  });

  test("submitting invalid input shows inline validation error", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByLabel("Aircraft registration or ICAO24 hex code");
    await input.fill("<script>");
    await page.getByRole("button", { name: "Lookup" }).click();

    await expect(
      page.getByText(
        "Enter a valid 6-character ICAO hex or tail registration."
      )
    ).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("enforces security headers, light/dark toggle, and responsive mobile layout", async ({
    page,
  }) => {
    const response = await page.goto("/");
    expect(response).not.toBeNull();
    const headers = response!.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headers["x-frame-options"]).toBe("DENY");

    // Theme toggle accessibility & class switch
    const toggle = page.getByRole("button", {
      name: "Toggle light and dark mode",
    });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await toggle.click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);

    // Mobile viewport (375px) renders cleanly without horizontal overflow
    await page.setViewportSize({ width: 375, height: 812 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
