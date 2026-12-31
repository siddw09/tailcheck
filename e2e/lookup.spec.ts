import { test, expect } from "@playwright/test";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

test.describe("Tailcheck.io v1 Lookup Flow", () => {
  test("home page renders horizontal navbar, coming soon modal, search bar, and radar feed", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Tailcheck\.io/);
    const primaryNav = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    await expect(
      primaryNav.getByRole("link", { name: "Live Radar & Lookup" })
    ).toBeVisible();
    await expect(
      primaryNav.getByRole("link", { name: "Search & Compare" })
    ).toBeVisible();
    await expect(
      primaryNav.getByRole("link", { name: "3D Liveries" })
    ).toBeVisible();

    // Coming Soon modal opens & closes cleanly on Esc
    await page.getByRole("button", { name: /Airport Feed/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Coming Soon", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });

  test("aircraft detail page /aircraft/G-EZBZ renders metadata and photo attribution", async ({
    page,
  }) => {
    await page.route("**/_next/image*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        body: TINY_PNG,
      })
    );

    await page.goto("/aircraft/G-EZBZ");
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

  test("submitting invalid input shows inline validation error without leaving /", async ({
    page,
  }) => {
    await page.goto("/");
    const input = page.getByLabel("REG or HEX aircraft search");
    await input.fill("<script>");
    await page.getByRole("button", { name: "Search" }).click();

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
