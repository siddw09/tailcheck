import { describe, it, expect, vi, beforeEach } from "vitest";
import { resolveHexAllocation } from "./hex-allocation";

const mockFind = vi.fn();

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: vi.fn().mockResolvedValue({}),
}));

vi.mock("@/lib/db/models/IcaoAllocationPrefix", () => ({
  IcaoAllocationPrefix: {
    find: (...args: unknown[]) => ({
      lean: () => mockFind(...args),
    }),
  },
}));

describe("resolveHexAllocation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null for invalid hex input without querying DB", async () => {
    const result = await resolveHexAllocation("G-EZBZ");
    expect(result).toBeNull();
    expect(mockFind).not.toHaveBeenCalled();
  });

  it("prioritizes military block over broader civil block", async () => {
    mockFind.mockResolvedValueOnce([
      {
        startInt: parseInt("A00000", 16),
        endInt: parseInt("AFFFFF", 16),
        startHex: "A00000",
        endHex: "AFFFFF",
        country: "United States",
        countryCode: "US",
        isMilitary: false,
        notes: "United States (Broad)",
      },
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

    const result = await resolveHexAllocation("ae01ce");
    expect(result).toEqual({
      country: "United States",
      countryCode: "US",
      isMilitary: true,
      notes: "USAF / US Military",
      startHex: "ADF7C8",
      endHex: "AFFFFF",
    });
  });

  it("prioritizes narrower range when military status is equal", async () => {
    mockFind.mockResolvedValueOnce([
      {
        startInt: parseInt("800000", 16),
        endInt: parseInt("8FFFFF", 16),
        startHex: "800000",
        endHex: "8FFFFF",
        country: "Regional",
        countryCode: "XX",
        isMilitary: false,
      },
      {
        startInt: parseInt("800000", 16),
        endInt: parseInt("801FFF", 16),
        startHex: "800000",
        endHex: "801FFF",
        country: "India",
        countryCode: "IN",
        isMilitary: false,
        notes: "India",
      },
    ]);

    const result = await resolveHexAllocation("8004A1");
    expect(result?.country).toBe("India");
    expect(result?.countryCode).toBe("IN");
    expect(result?.isMilitary).toBe(false);
  });

  it("returns null when no allocation prefix matches", async () => {
    mockFind.mockResolvedValueOnce([]);
    const result = await resolveHexAllocation("FFFFFF");
    expect(result).toBeNull();
  });
});
