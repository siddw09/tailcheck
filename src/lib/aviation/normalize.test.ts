import { describe, it, expect } from "vitest";
import { normalizeAircraftQuery } from "./normalize";

describe("normalizeAircraftQuery", () => {
  it("normalizes lowercase hex and strips 0x prefix", () => {
    expect(normalizeAircraftQuery("0x4010ee")).toEqual({
      ok: true,
      data: {
        query: "4010EE",
        queryType: "hex",
        lookupKey: "hex:4010EE",
      },
    });

    expect(normalizeAircraftQuery("  0Xae01ce  ")).toEqual({
      ok: true,
      data: {
        query: "AE01CE",
        queryType: "hex",
        lookupKey: "hex:AE01CE",
      },
    });
  });

  it("classifies 6-char hex codes as hex", () => {
    expect(normalizeAircraftQuery("40621d")).toEqual({
      ok: true,
      data: {
        query: "40621D",
        queryType: "hex",
        lookupKey: "hex:40621D",
      },
    });
  });

  it("classifies tail registrations as registration", () => {
    expect(normalizeAircraftQuery("  g-ezbz  ")).toEqual({
      ok: true,
      data: {
        query: "G-EZBZ",
        queryType: "registration",
        lookupKey: "reg:G-EZBZ",
      },
    });

    expect(normalizeAircraftQuery("N12345")).toEqual({
      ok: true,
      data: {
        query: "N12345",
        queryType: "registration",
        lookupKey: "reg:N12345",
      },
    });

    // 6-char alphanumeric with non-hex letters (e.g. G, Z) is a registration
    expect(normalizeAircraftQuery("N123AB")).toEqual({
      ok: true,
      data: {
        query: "N123AB",
        queryType: "registration",
        lookupKey: "reg:N123AB",
      },
    });
  });

  it("rejects empty, too short, too long, or unsafe inputs", () => {
    const invalidInputs = [
      "",
      "   ",
      "A",
      "0x",
      "<script>",
      "G-EZBZ!",
      "ABCDEFGHIJKLM", // 13 chars
      null,
      undefined,
    ];

    for (const input of invalidInputs) {
      const result = normalizeAircraftQuery(input);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe(
          "Enter a valid 6-character ICAO hex or tail registration."
        );
      }
    }
  });
});
