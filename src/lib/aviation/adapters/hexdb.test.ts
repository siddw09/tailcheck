import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fetchHexdbByHex,
  fetchHexByRegistration,
  fetchAircraftFromHexdb,
} from "./hexdb";

describe("hexdb.io adapter", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("parses valid aircraft JSON for a 6-char hex", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ModeS: "4010ee",
          Registration: "g-ezbz",
          Manufacturer: "Airbus",
          ICAOTypeCode: "a319",
          Type: "A319 111",
          RegisteredOwners: "easyJet Airline",
          OperatorFlagCode: "ezy",
        }),
        { status: 200 }
      )
    );

    const result = await fetchHexdbByHex("4010EE");
    expect(result).toEqual({
      icaoHex: "4010EE",
      registration: "G-EZBZ",
      manufacturer: "Airbus",
      model: "A319 111",
      icaoTypeCode: "A319",
      operator: "easyJet Airline",
      operatorCode: "EZY",
    });
  });

  it("resolves registration to hex and then fetches aircraft", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("4010ee\n", { status: 200 }))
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
      );

    globalThis.fetch = fetchMock;

    const result = await fetchAircraftFromHexdb("G-EZBZ", "registration");
    expect(result?.icaoHex).toBe("4010EE");
    expect(result?.registration).toBe("G-EZBZ");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns null on 404 or n/a response", async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("n/a", { status: 200 }));
    expect(await fetchHexByRegistration("ZZ-99999")).toBeNull();

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("Not Found", { status: 404 }));
    expect(await fetchHexdbByHex("AE01CE")).toBeNull();
  });

  it("rejects malformed JSON or network timeouts gracefully", async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("not-json", { status: 200 }));
    expect(await fetchHexdbByHex("4010EE")).toBeNull();

    globalThis.fetch = vi
      .fn()
      .mockRejectedValueOnce(new DOMException("Timeout", "TimeoutError"));
    expect(await fetchHexdbByHex("4010EE")).toBeNull();
  });
});
