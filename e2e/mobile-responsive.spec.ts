import { test, expect, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth);
}

test.describe("Tailcheck.io Mobile (390x844) & Tablet (768x1024) Responsiveness", () => {
  test("renders cleanly across /, /catalog, /compare, and /3d at 390x844 mobile viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // 1. Home / Live World Radar & Lookup
    await page.goto("/");
    await expectNoHorizontalOverflow(page);

    // Navbar: 44x44px hamburger & theme toggle
    const menuBtn = page.getByRole("button", { name: "Open navigation menu" });
    await expect(menuBtn).toBeVisible();
    const menuBox = await menuBtn.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.width).toBeGreaterThanOrEqual(44);
    expect(menuBox!.height).toBeGreaterThanOrEqual(44);

    // Open mobile drawer and verify Coming Soon auto-close -> centered modal
    await menuBtn.click();
    const mobileNav = page.getByRole("navigation", {
      name: "Mobile navigation",
    });
    await expect(mobileNav).toBeVisible();
    await expect(
      mobileNav.getByRole("link", { name: "Live Radar & Lookup" })
    ).toBeVisible();
    await expect(
      mobileNav.getByRole("link", { name: "Search & Compare" })
    ).toBeVisible();
    await expect(
      mobileNav.getByRole("link", { name: "3D Liveries" })
    ).toBeVisible();

    await mobileNav.getByRole("button", { name: /Airport Feed/i }).click();
    await expect(mobileNav).not.toBeVisible();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // Live Frames toggle + card selection stays on / with "Back to Map"
    const framesToggle = page.getByRole("button", { name: /Live Frames/i });
    await expect(framesToggle).toBeVisible();
    await framesToggle.click();
    await expect(page.getByTestId("feed-card-4010EE")).not.toBeVisible();
    await framesToggle.click();
    await expect(page.getByTestId("feed-card-4010EE")).toBeVisible();

    await page.getByTestId("feed-card-4010EE").click();
    await expect(page).toHaveURL(/\/$/);
    const panel = page.getByTestId("selected-aircraft-panel");
    await expect(panel).toBeVisible();
    await expect(
      panel.getByRole("button", { name: /Back to Map/i })
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    // 2. Catalog / Search
    await page.goto("/catalog");
    await expect(
      page.getByRole("heading", { name: "Universal Aircraft Directory" })
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    // 3. Compare Matrix
    await page.goto("/compare?a=a321neo&b=a350-900");
    await expect(
      page.getByRole("heading", { name: "Side-by-Side Aircraft Comparison" })
    ).toBeVisible();
    await expect(page.getByText("+107.5%")).toBeVisible();
    await expectNoHorizontalOverflow(page);

    // 4. 3D Livery Viewer (dvh bottom dock fits within 844px height)
    await page.goto("/3d");
    await expect(page.getByText(/LIVERY REF/i)).toBeVisible();
    await expectNoHorizontalOverflow(page);
    const dock = page.getByRole("button", { name: "Emirates" });
    await expect(dock).toBeVisible();
    const dockBox = await dock.boundingBox();
    expect(dockBox).not.toBeNull();
    expect(dockBox!.height).toBeGreaterThanOrEqual(44);
    expect(dockBox!.y + dockBox!.height).toBeLessThanOrEqual(844);
  });

  test("renders desktop horizontal navbar cleanly without overflow at 768x1024 tablet", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });

    for (const url of [
      "/",
      "/catalog",
      "/compare?a=a321neo&b=a350-900",
      "/3d",
    ]) {
      await page.goto(url);
      await expect(
        page.getByRole("navigation", { name: "Primary navigation" })
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });
});
