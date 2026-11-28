import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  haversineNm,
  computeFlightProgressAndEta,
  getLiveAircraftStatus,
} from "./live-service";

const mockConnect = vi.fn();
const mockAircraftCacheFindOne = vi.fn();
const mockAirportFindOne = vi.fn();
const mockAirlineFindOne = vi.fn();
const mockHistoryFindOne = vi.fn();
const mockHistoryUpdate = vi.fn();
const mockFetchLiveAdsb = vi.fn();
const mockFetchRoute = vi.fn();

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: () => mockConnect(),
}));

vi.mock("@/lib/db/models/AircraftCache", () => ({
  AircraftCache: {
    findOne: (...args: unknown[]) => ({
      lean: () => mockAircraftCacheFindOne(...args),
    }),
  },
}));

vi.mock("@/lib/db/models/Airport", () => ({
  Airport: {
    findOne: (...args: unknown[]) => ({
      lean: () => mockAirportFindOne(...args),
    }),
  },
}));

vi.mock("@/lib/db/models/AirlineAsset", () => ({
  AirlineAsset: {
    findOne: (...args: unknown[]) => ({
      lean: () => mockAirlineFindOne(...args),
    }),
  },
}));

vi.mock("@/lib/db/models/FlightHistoryCache", () => ({
  FlightHistoryCache: {
    findOne: (...args: unknown[]) => ({
      lean: () => mockHistoryFindOne(...args),
    }),
    findOneAndUpdate: (...args: unknown[]) => mockHistoryUpdate(...args),
  },
}));

vi.mock("@/lib/aviation/adapters/adsblol", () => ({
  fetchLiveAdsbByHex: (...args: unknown[]) => mockFetchLiveAdsb(...args),
}));

vi.mock("@/lib/aviation/adapters/adsbdb", () => ({
  fetchRouteByCallsign: (...args: unknown[]) => mockFetchRoute(...args),
}));

describe("live-service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.TAILCHECK_E2E_FIXTURES;
  });

  it("computes great-circle distance and ETA accurately", () => {
    // LHR to JFK is roughly ~2990 nm
    const dist = haversineNm(51.47, -0.4543, 40.6413, -73.7781);
    expect(dist).toBeGreaterThan(2900);
    expect(dist).toBeLessThan(3100);

    const now = new Date("2026-11-28T12:00:00.000Z");
    const progress = computeFlightProgressAndEta({
      currentLat: 46.0,
      currentLon: -37.0,
      groundSpeedKts: 450,
      originLat: 51.47,
      originLon: -0.4543,
      destLat: 40.6413,
      destLon: -73.7781,
      now,
    });

    expect(progress.progressPct).toBeGreaterThan(35);
    expect(progress.progressPct).toBeLessThan(65);
    expect(progress.departureUtc).not.toBeNull();
    expect(progress.etaUtc).not.toBeNull();
    expect(new Date(progress.etaUtc!).getTime()).toBeGreaterThan(now.getTime());
  });

  it("returns airborne telemetry with route, tail logo, airframe age, and caches flight leg", async () => {
    mockConnect.mockResolvedValueOnce(undefined);
    mockAircraftCacheFindOne.mockResolvedValueOnce({
      operatorCode: "EZY",
      operator: "easyJet Airline",
    });
    mockHistoryFindOne.mockResolvedValueOnce(null);
    mockFetchLiveAdsb.mockResolvedValueOnce({
      icaoHex: "4010EE",
      callsign: "EZY123",
      registration: "G-EZBZ",
      icaoTypeCode: "A319",
      yearBuilt: 2018,
      lat: 46.0,
      lon: -37.0,
      altFt: 36000,
      groundSpeedKts: 460,
      trackDeg: 280,
      verticalRateFpm: 0,
      squawk: "4211",
      isOnGround: false,
    });
    mockFetchRoute.mockResolvedValueOnce({
      callsign: "EZY123",
      airlineName: "easyJet",
      airlineIcao: "EZY",
      origin: {
        icao: "EGLL",
        iata: "LHR",
        name: "London Heathrow",
        city: "London",
        country: "GB",
        lat: 51.47,
        lon: -0.4543,
      },
      destination: {
        icao: "KJFK",
        iata: "JFK",
        name: "JFK Intl",
        city: "New York",
        country: "US",
        lat: 40.6413,
        lon: -73.7781,
      },
    });
    mockAirportFindOne
      .mockResolvedValueOnce({
        icao: "EGLL",
        iata: "LHR",
        name: "London Heathrow Airport",
        city: "London",
        lat: 51.47,
        lon: -0.4543,
        timezone: "Europe/London",
      })
      .mockResolvedValueOnce({
        icao: "KJFK",
        iata: "JFK",
        name: "John F. Kennedy International Airport",
        city: "New York",
        lat: 40.6413,
        lon: -73.7781,
        timezone: "America/New_York",
      });
    mockAirlineFindOne.mockResolvedValueOnce({
      operatorCode: "EZY",
      name: "easyJet",
      tailLogoUrl: "https://images.kiwi.com/airlines/64/U2.png",
    });
    mockHistoryUpdate.mockResolvedValueOnce(undefined);

    const result = await getLiveAircraftStatus("0x4010ee");

    expect(result.isLive).toBe(true);
    expect(result.icaoHex).toBe("4010EE");
    expect(result.airframe.yearBuilt).toBe(2018);
    expect(result.airframe.tailLogoUrl).toBe(
      "https://images.kiwi.com/airlines/64/U2.png"
    );
    expect(result.flight?.origin?.iata).toBe("LHR");
    expect(result.flight?.destination?.iata).toBe("JFK");
    expect(result.flight?.progressPct).toBeGreaterThan(0);
    expect(result.recentFlights).toHaveLength(1);
    expect(mockHistoryUpdate).toHaveBeenCalledTimes(1);
  });

  it("returns grounded fallback when aircraft is not transmitting", async () => {
    mockConnect.mockResolvedValueOnce(undefined);
    mockAircraftCacheFindOne.mockResolvedValueOnce({
      operatorCode: "AIC",
      operator: "Air India",
    });
    mockHistoryFindOne.mockResolvedValueOnce({
      flights: [
        {
          callsign: "AIC101",
          originIcao: "VIDP",
          originIata: "DEL",
          destinationIcao: "EGLL",
          destinationIata: "LHR",
          departureUtc: "2026-11-27T10:00:00.000Z",
        },
      ],
    });
    mockFetchLiveAdsb.mockResolvedValueOnce(null);
    mockAirlineFindOne.mockResolvedValueOnce({
      operatorCode: "AIC",
      name: "Air India",
      tailLogoUrl: "https://images.kiwi.com/airlines/64/AI.png",
    });

    const result = await getLiveAircraftStatus("8015F7");

    expect(result.isLive).toBe(false);
    expect(result.position).toBeNull();
    expect(result.flight).toBeNull();
    expect(result.airframe.operatorName).toBe("Air India");
    expect(result.recentFlights).toHaveLength(1);
  });
});
