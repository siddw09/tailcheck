import { describe, it, expect, vi, beforeEach } from "vitest";
import { fetchRouteByCallsign } from "./adsbdb";

describe("adsbdb.com adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("parses valid callsign route with origin and destination", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          response: {
            flightroute: {
              callsign: "EZY123",
              airline: { name: "easyJet", icao: "EZY", iata: "U2" },
              origin: {
                icao_code: "EGLL",
                iata_code: "LHR",
                name: "London Heathrow Airport",
                municipality: "London",
                country_iso_name: "GB",
                latitude: 51.47,
                longitude: -0.4543,
              },
              destination: {
                icao_code: "KJFK",
                iata_code: "JFK",
                name: "John F. Kennedy International Airport",
                municipality: "New York",
                country_iso_name: "US",
                latitude: 40.6413,
                longitude: -73.7781,
              },
            },
          },
        }),
        { status: 200 }
      )
    );

    const route = await fetchRouteByCallsign("ezy123");
    expect(route).toEqual({
      callsign: "EZY123",
      airlineName: "easyJet",
      airlineIcao: "EZY",
      origin: {
        icao: "EGLL",
        iata: "LHR",
        name: "London Heathrow Airport",
        city: "London",
        country: "GB",
        lat: 51.47,
        lon: -0.4543,
      },
      destination: {
        icao: "KJFK",
        iata: "JFK",
        name: "John F. Kennedy International Airport",
        city: "New York",
        country: "US",
        lat: 40.6413,
        lon: -73.7781,
      },
    });
  });

  it("returns null on unknown callsign or invalid input", async () => {
    expect(await fetchRouteByCallsign("!")).toBeNull();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ response: "unknown callsign" }), {
        status: 404,
      })
    );
    expect(await fetchRouteByCallsign("ZZZ999")).toBeNull();
  });

  it("returns null on malformed payload", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ response: { flightroute: "bad" } }), {
        status: 200,
      })
    );
    expect(await fetchRouteByCallsign("EZY123")).toBeNull();
  });
});
