import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchLiveAdsbByHex } from "./adsblol";

describe("adsb.lol adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("parses airborne telemetry and trims callsign", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ac: [
            {
              hex: "4010ee",
              flight: "EZY123  ",
              r: "G-EZBZ",
              t: "A319",
              year: "2018",
              lat: 51.47,
              lon: -0.4543,
              alt_baro: 36000,
              gs: 452.4,
              track: 248.2,
              baro_rate: -128,
              squawk: "4211",
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res = await fetchLiveAdsbByHex("4010ee");
    expect(res).toEqual({
      icaoHex: "4010EE",
      callsign: "EZY123",
      registration: "G-EZBZ",
      icaoTypeCode: "A319",
      yearBuilt: 2018,
      lat: 51.47,
      lon: -0.4543,
      altFt: 36000,
      groundSpeedKts: 452,
      trackDeg: 248,
      verticalRateFpm: -128,
      squawk: "4211",
      isOnGround: false,
    });
  });

  it("marks aircraft on ground when alt_baro is 'ground'", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ac: [
            {
              hex: "8015f7",
              lat: 28.5562,
              lon: 77.1,
              alt_baro: "ground",
              gs: 12,
              track: 90,
            },
          ],
        }),
        { status: 200 }
      )
    );

    const res = await fetchLiveAdsbByHex("8015F7");
    expect(res?.isOnGround).toBe(true);
    expect(res?.altFt).toBe(0);
  });

  it("returns null on invalid hex, empty ac array, or malformed JSON", async () => {
    const invalid = await fetchLiveAdsbByHex("BAD");
    expect(invalid).toBeNull();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ac: [] }), { status: 200 })
    );
    expect(await fetchLiveAdsbByHex("4010EE")).toBeNull();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ac: [{ lat: "not-a-number" }] }), {
        status: 200,
      })
    );
    expect(await fetchLiveAdsbByHex("4010EE")).toBeNull();
  });

  it("returns null when fetch rejects", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("timeout"));
    expect(await fetchLiveAdsbByHex("4010EE")).toBeNull();
  });
});
