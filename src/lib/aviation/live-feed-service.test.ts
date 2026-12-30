import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getLiveWorldFeed,
  normalizeHubAircraft,
  resetLiveFeedCache,
} from "./live-feed-service";

describe("live-feed-service", () => {
  afterEach(() => {
    resetLiveFeedCache();
    vi.restoreAllMocks();
  });

  it("filters grounded/invalid records and deduplicates by icaoHex", () => {
    const list = normalizeHubAircraft([
      {
        hex: "80149b",
        flight: "IGO957M ",
        r: "VT-ILW",
        t: "A21N",
        lat: 16.4,
        lon: 74.2,
        alt_baro: 29550,
        gs: 456.7,
        track: 332.1,
      },
      {
        hex: "80149b",
        flight: "DUP",
        lat: 16.4,
        lon: 74.2,
        alt_baro: 29550,
      },
      {
        hex: "4010ee",
        flight: "EZY1",
        lat: 51.4,
        lon: -0.4,
        alt_baro: "ground",
      },
      {
        hex: "BAD",
        lat: 51.4,
        lon: -0.4,
        alt_baro: 10000,
      },
    ]);

    expect(list).toHaveLength(1);
    expect(list[0]).toEqual({
      icaoHex: "80149B",
      callsign: "IGO957M",
      registration: "VT-ILW",
      type: "A21N",
      lat: 16.4,
      lon: 74.2,
      altFt: 29550,
      speedKts: 457,
      heading: 332,
    });
  });

  it("caches the aggregated live feed for 15 seconds", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      new Response(
        JSON.stringify({
          ac: [
            {
              hex: "4010EE",
              flight: "EZY123",
              r: "G-EZBZ",
              t: "A319",
              lat: 51.1,
              lon: 0.2,
              alt_baro: 36000,
              gs: 460,
              track: 280,
            },
          ],
        }),
        { status: 200 }
      )
    );

    const first = await getLiveWorldFeed();
    expect(first.status).toBe("ok");
    expect(first.source).toBe("adsb.lol");
    expect(first.aircraft.length).toBeGreaterThanOrEqual(1);
    const callCountAfterFirst = spy.mock.calls.length;

    const second = await getLiveWorldFeed();
    expect(second.source).toBe("cache");
    expect(spy.mock.calls.length).toBe(callCountAfterFirst);
  });
});
