import { test, expect } from "@playwright/test";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

test.describe("Tailcheck.io v2 Live Tracking & Expanded Dossier", () => {
  test("renders airborne live mini-map, flight progress, airframe age, tail logo, and recent flights", async ({
    page,
  }) => {
    await page.route("**/_next/image*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        body: TINY_PNG,
      })
    );

    await page.route("**/api/v1/aircraft/4010EE/live", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "ok",
          icaoHex: "4010EE",
          isLive: true,
          checkedAt: "2026-11-28T15:00:00.000Z",
          airframe: {
            yearBuilt: 2018,
            airframeAgeYears: 8,
            operatorCode: "EZY",
            operatorName: "easyJet Airline",
            tailLogoUrl: "https://images.kiwi.com/airlines/64/U2.png",
          },
          position: {
            lat: 45.6,
            lon: -35.2,
            altFt: 36000,
            groundSpeedKts: 465,
            trackDeg: 282,
            verticalRateFpm: 0,
            squawk: "4211",
          },
          flight: {
            callsign: "EZY123",
            origin: {
              icao: "EGLL",
              iata: "LHR",
              name: "London Heathrow Airport",
              city: "London",
              lat: 51.47,
              lon: -0.4543,
              timezone: "Europe/London",
            },
            destination: {
              icao: "KJFK",
              iata: "JFK",
              name: "John F. Kennedy International Airport",
              city: "New York",
              lat: 40.6413,
              lon: -73.7781,
              timezone: "America/New_York",
            },
            departureUtc: "2026-11-28T12:00:00.000Z",
            etaUtc: "2026-11-28T19:15:00.000Z",
            progressPct: 43,
          },
          recentFlights: [
            {
              callsign: "EZY122",
              originIcao: "LEPA",
              originIata: "PMI",
              destinationIcao: "EGLL",
              destinationIata: "LHR",
              departureUtc: "2026-11-28T05:00:00.000Z",
              durationMinutes: 150,
            },
          ],
        }),
      })
    );

    await page.goto("/aircraft/G-EZBZ");

    await expect(page.getByText("Live ADS-B", { exact: true })).toBeVisible();
    await expect(page.getByText("Built 2018 · 8 yrs")).toBeVisible();
    await expect(page.getByAltText("easyJet Airline tail logo")).toBeVisible();

    await expect(page.getByTestId("live-minimap-canvas")).toBeVisible();
    await expect(page.getByText("EZY123")).toBeVisible();
    await expect(page.getByText("LHR", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("JFK", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("43%")).toBeVisible();
    await expect(page.getByText("36,000 ft", { exact: true })).toBeVisible();
    await expect(page.getByText("465 kts", { exact: true })).toBeVisible();

    // Recent flights table
    await expect(page.getByText("EZY122")).toBeVisible();
    await expect(page.getByText("2h 30m")).toBeVisible();
  });

  test("renders grounded fallback cleanly when aircraft is not transmitting ADS-B", async ({
    page,
  }) => {
    await page.route("**/api/v1/aircraft/AE01CE/live", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "ok",
          icaoHex: "AE01CE",
          isLive: false,
          checkedAt: "2026-11-28T15:00:00.000Z",
          airframe: {
            yearBuilt: null,
            airframeAgeYears: null,
            operatorCode: null,
            operatorName: "USAF / US Military",
            tailLogoUrl: null,
          },
          position: null,
          flight: null,
          recentFlights: [
            {
              callsign: "RCH401",
              originIcao: "VIDP",
              originIata: "DEL",
              destinationIcao: "EGLL",
              destinationIata: "LHR",
              departureUtc: "2026-11-27T10:00:00.000Z",
              durationMinutes: 540,
            },
          ],
        }),
      })
    );

    await page.goto("/aircraft/AE01CE");

    await expect(page.getByText("On Ground", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Aircraft On Ground or Out of Coverage")
    ).toBeVisible();
    await expect(page.getByText("No Live Flight In Progress")).toBeVisible();
    await expect(page.getByText("RCH401")).toBeVisible();
  });

  test("navigates to /live radar tracker from sidebar and validates hex input", async ({
    page,
  }) => {
    await page.route("**/api/v1/aircraft/*/live", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "ok",
          icaoHex: "4010EE",
          isLive: false,
          checkedAt: "2026-11-28T15:00:00.000Z",
          airframe: {
            yearBuilt: null,
            airframeAgeYears: null,
            operatorCode: null,
            operatorName: null,
            tailLogoUrl: null,
          },
          position: null,
          flight: null,
          recentFlights: [],
        }),
      })
    );

    await page.goto("/");
    await page.getByRole("link", { name: /Live Radar Tracker/i }).click();
    await expect(page).toHaveURL(/\/live$/);

    await expect(
      page.getByRole("heading", { name: /Track Live Aircraft by ICAO24 Hex/i })
    ).toBeVisible();

    const hexInput = page.getByLabel("ICAO24 Hex Code");
    await hexInput.fill("BAD");
    await page.getByRole("button", { name: "Track Hex" }).click();

    await expect(
      page.getByText("Enter a valid 6-character ICAO24 hex code (e.g. 4010EE).")
    ).toBeVisible();
  });
});
