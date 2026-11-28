import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { lookupAircraft } from "./lookup-service";

const mockFindOne = vi.fn();
const mockUpdateOne = vi.fn();
const mockPrefixFind = vi.fn();

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: vi.fn().mockResolvedValue({}),
}));

vi.mock("@/lib/db/models/AircraftCache", () => ({
  AircraftCache: {
    findOne: (...args: unknown[]) => ({
      lean: () => mockFindOne(...args),
    }),
    updateOne: (...args: unknown[]) => mockUpdateOne(...args),
  },
}));

vi.mock("@/lib/db/models/IcaoAllocationPrefix", () => ({
  IcaoAllocationPrefix: {
    find: (...args: unknown[]) => ({
      lean: () => mockPrefixFind(...args),
    }),
  },
}));

describe("lookupAircraft service", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateOne.mockResolvedValue({ acknowledged: true });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("returns cached found document without calling upstream fetch", async () => {
    mockFindOne.mockResolvedValueOnce({
      lookupKey: "hex:4010EE",
      icaoHex: "4010EE",
      registration: "G-EZBZ",
      status: "found",
      operator: "easyJet Airline",
      operatorCode: "EZY",
      country: "United Kingdom",
      countryCode: "GB",
      isMilitary: false,
      manufacturer: "Airbus",
      model: "A319 111",
      icaoTypeCode: "A319",
      photo: {
        thumbnailUrl: "https://t.planespotters.net/t.jpg",
        largeUrl: "https://t.planespotters.net/l.jpg",
        link: "https://www.planespotters.net/photo/1",
        photographer: "John Doe",
      },
    });

    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy;

    const result = await lookupAircraft({
      query: "4010EE",
      queryType: "hex",
      lookupKey: "hex:4010EE",
    });

    expect(result.status).toBe("found");
    if (result.status === "found") {
      expect(result.source).toBe("cache");
      expect(result.aircraft.registration).toBe("G-EZBZ");
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("queries upstream on cache miss, writes 7d cache, and returns upstream source", async () => {
    mockFindOne.mockResolvedValueOnce(null);
    mockPrefixFind.mockResolvedValueOnce([
      {
        startInt: parseInt("400000", 16),
        endInt: parseInt("43BFFF", 16),
        startHex: "400000",
        endHex: "43BFFF",
        country: "United Kingdom",
        countryCode: "GB",
        isMilitary: false,
      },
    ]);

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ModeS: "4010EE",
            Registration: "G-EZBZ",
            Manufacturer: "Airbus",
            ICAOTypeCode: "A319",
            Type: "A319 111",
            RegisteredOwners: "easyJet Airline",
            OperatorFlagCode: "EZY",
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            photos: [
              {
                thumbnail_large: { src: "https://t.planespotters.net/l.jpg" },
                link: "https://www.planespotters.net/photo/1",
                photographer: "John Doe",
              },
            ],
          }),
          { status: 200 }
        )
      );

    const result = await lookupAircraft({
      query: "4010EE",
      queryType: "hex",
      lookupKey: "hex:4010EE",
    });

    expect(result.status).toBe("found");
    if (result.status === "found") {
      expect(result.source).toBe("upstream");
      expect(result.aircraft.country).toBe("United Kingdom");
      expect(result.aircraft.photo?.photographer).toBe("John Doe");
    }
    expect(mockUpdateOne).toHaveBeenCalledTimes(1);
  });

  it("falls back to military hex allocation when hexdb returns 404", async () => {
    mockFindOne.mockResolvedValueOnce(null);
    mockPrefixFind.mockResolvedValueOnce([
      {
        startInt: parseInt("ADF7C8", 16),
        endInt: parseInt("AFFFFF", 16),
        startHex: "ADF7C8",
        endHex: "AFFFFF",
        country: "United States",
        countryCode: "US",
        isMilitary: true,
        notes: "USAF / US Military",
      },
    ]);

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("Not Found", { status: 404 }));

    const result = await lookupAircraft({
      query: "AE01CE",
      queryType: "hex",
      lookupKey: "hex:AE01CE",
    });

    expect(result.status).toBe("partial_hex_match");
    if (result.status === "partial_hex_match") {
      expect(result.source).toBe("icao_prefix_fallback");
      expect(result.aircraft.isMilitary).toBe(true);
      expect(result.aircraft.operator).toBe("USAF / US Military");
      expect(result.aircraft.countryCode).toBe("US");
    }
    expect(mockUpdateOne).toHaveBeenCalledTimes(1);
  });

  it("caches negative not_found result when nothing matches", async () => {
    mockFindOne.mockResolvedValueOnce(null);
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("n/a", { status: 200 }));

    const result = await lookupAircraft({
      query: "ZZ-99999",
      queryType: "registration",
      lookupKey: "reg:ZZ-99999",
    });

    expect(result).toEqual({
      status: "not_found",
      error: "No aircraft or allocation block matched.",
    });
    expect(mockUpdateOne).toHaveBeenCalledTimes(1);
  });
});
