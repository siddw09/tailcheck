import { describe, it, expect } from "vitest";
import { PREFIX_DATA, PREFIX_DEFINITIONS } from "./seed-prefixes";

describe("ICAO Hex Allocation Seed Data", () => {
  it("contains prefix definitions covering military and civil ranges", () => {
    expect(PREFIX_DEFINITIONS.length).toBeGreaterThanOrEqual(15);
    expect(PREFIX_DATA.length).toBe(PREFIX_DEFINITIONS.length);
  });

  it("ensures every prefix has valid 6-char hex codes and valid integer conversions", () => {
    const hexPattern = /^[0-9A-F]{6}$/;

    for (const item of PREFIX_DATA) {
      expect(item.startHex).toMatch(hexPattern);
      expect(item.endHex).toMatch(hexPattern);
      expect(item.startInt).toBe(parseInt(item.startHex, 16));
      expect(item.endInt).toBe(parseInt(item.endHex, 16));
      expect(item.startInt).toBeLessThanOrEqual(item.endInt);
      expect(item.country.length).toBeGreaterThan(0);
      expect(item.countryCode).toMatch(/^[A-Z]{2}$/);
      expect(typeof item.isMilitary).toBe("boolean");
    }
  });

  it("includes mandatory military allocation blocks", () => {
    // US Military: ADF7C8–AFFFFF
    const usMil = PREFIX_DATA.find((p) => p.startHex === "ADF7C8" && p.endHex === "AFFFFF");
    expect(usMil).toBeDefined();
    expect(usMil?.isMilitary).toBe(true);
    expect(usMil?.countryCode).toBe("US");

    // UK Military (RAF): 43C000–43CFFF
    const ukMil = PREFIX_DATA.find((p) => p.startHex === "43C000" && p.endHex === "43CFFF");
    expect(ukMil).toBeDefined();
    expect(ukMil?.isMilitary).toBe(true);
    expect(ukMil?.countryCode).toBe("GB");

    // German Military: 3E8000–3EBFFF
    const deMil = PREFIX_DATA.find((p) => p.startHex === "3E8000" && p.endHex === "3EBFFF");
    expect(deMil).toBeDefined();
    expect(deMil?.isMilitary).toBe(true);
    expect(deMil?.countryCode).toBe("DE");

    // Australian Military: 7CF800–7CFFFF
    const auMil = PREFIX_DATA.find((p) => p.startHex === "7CF800" && p.endHex === "7CFFFF");
    expect(auMil).toBeDefined();
    expect(auMil?.isMilitary).toBe(true);
    expect(auMil?.countryCode).toBe("AU");
  });

  it("includes major civil country blocks", () => {
    // India: 800000–801FFF
    const india = PREFIX_DATA.find((p) => p.countryCode === "IN");
    expect(india).toBeDefined();
    expect(india?.isMilitary).toBe(false);

    // US Civil
    const usCivil = PREFIX_DATA.find((p) => p.countryCode === "US" && !p.isMilitary);
    expect(usCivil).toBeDefined();

    // UK Civil
    const ukCivil = PREFIX_DATA.find((p) => p.countryCode === "GB" && !p.isMilitary);
    expect(ukCivil).toBeDefined();
  });
});
