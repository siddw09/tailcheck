import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLiveAdsbByHex, fetchLiveAdsbByReg } from "./adapters/adsblol";
import { fetchRouteByCallsign } from "./adapters/adsbdb";
import { computeFlightProgressAndEta } from "./live-service";
import { normalizeAircraftQuery } from "./normalize";
import { extractClientIp } from "@/lib/rate-limit";

describe("Indian flights trial tests & backend security hardening", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("normalizes Indian VT- registrations and 80xxxx ICAO24 hex codes", () => {
    const reg = normalizeAircraftQuery("  vt-ixf ");
    expect(reg.ok).toBe(true);
    if (reg.ok) {
      expect(reg.data.queryType).toBe("registration");
      expect(reg.data.query).toBe("VT-IXF");
    }

    const hex = normalizeAircraftQuery("0x80149b");
    expect(hex.ok).toBe(true);
    if (hex.ok) {
      expect(hex.data.queryType).toBe("hex");
      expect(hex.data.query).toBe("80149B");
    }
  });

  it("parses live Indian ADS-B telemetry by hex (IGO957M / 80149B) and reg (VT-IXF / 8016BA)", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ac: [
              {
                hex: "80149b",
                flight: "IGO957M ",
                r: "VT-ILW",
                t: "A21N",
                lat: 16.42,
                lon: 74.18,
                alt_baro: 29550,
                gs: 456.8,
                track: 332,
                baro_rate: 0,
                squawk: "3214",
              },
            ],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ac: [
              {
                hex: "8016ba",
                flight: "IGO5932 ",
                r: "VT-IXF",
                t: "A20N",
                lat: 26.91,
                lon: 76.55,
                alt_baro: 36900,
                gs: 436,
                track: 15,
              },
            ],
          }),
          { status: 200 }
        )
      );

    const byHex = await fetchLiveAdsbByHex("80149B");
    expect(byHex).not.toBeNull();
    expect(byHex?.callsign).toBe("IGO957M");
    expect(byHex?.registration).toBe("VT-ILW");
    expect(byHex?.altFt).toBe(29550);
    expect(byHex?.isOnGround).toBe(false);

    const byReg = await fetchLiveAdsbByReg("VT-IXF");
    expect(byReg).not.toBeNull();
    expect(byReg?.icaoHex).toBe("8016BA");
    expect(byReg?.callsign).toBe("IGO5932");
  });

  it("resolves domestic Indian route (VOCB -> VABB) and computes progress & ETA", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          response: {
            flightroute: {
              callsign: "IGO957M",
              airline: { name: "IndiGo", icao: "IGO", iata: "6E" },
              origin: {
                icao_code: "VOCB",
                iata_code: "CJB",
                name: "Coimbatore International Airport",
                municipality: "Coimbatore",
                country_iso_name: "IN",
                latitude: 11.03,
                longitude: 77.0434,
              },
              destination: {
                icao_code: "VABB",
                iata_code: "BOM",
                name: "Chhatrapati Shivaji Maharaj International Airport",
                municipality: "Mumbai",
                country_iso_name: "IN",
                latitude: 19.0896,
                longitude: 72.8656,
              },
            },
          },
        }),
        { status: 200 }
      )
    );

    const route = await fetchRouteByCallsign("IGO957M");
    expect(route?.origin?.icao).toBe("VOCB");
    expect(route?.destination?.icao).toBe("VABB");

    const eta = computeFlightProgressAndEta({
      currentLat: 15.0,
      currentLon: 75.0,
      groundSpeedKts: 457,
      originLat: 11.03,
      originLon: 77.0434,
      destLat: 19.0896,
      destLon: 72.8656,
      now: new Date("2026-12-04T12:40:00.000Z"),
    });

    expect(eta.progressPct).toBeGreaterThan(40);
    expect(eta.progressPct).toBeLessThan(60);
    expect(eta.etaUtc).not.toBeNull();
  });

  it("rejects malformed or oversized x-forwarded-for headers in extractClientIp", () => {
    const spoofed = new Headers({
      "x-forwarded-for": `${"1.2.3.4,".repeat(20)}<script>alert(1)</script>`,
    });
    expect(extractClientIp(spoofed)).toBe("1.2.3.4");

    const invalid = new Headers({
      "x-forwarded-for": "not-an-ip!!<script>",
      "x-real-ip": "invalid_header_value_that_is_way_too_long_".repeat(3),
    });
    expect(extractClientIp(invalid)).toBe("127.0.0.1");
  });
});
