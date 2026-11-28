import { describe, it, expect } from "vitest";
import { AircraftCache } from "./AircraftCache";
import { IcaoAllocationPrefix } from "./IcaoAllocationPrefix";

describe("Mongoose 9 Models & Schemas", () => {
  describe("AircraftCache model", () => {
    it("is defined and registered as a model", () => {
      expect(AircraftCache).toBeDefined();
      expect(AircraftCache.modelName).toBe("AircraftCache");
    });

    it("has expected schema fields and types", () => {
      const paths = AircraftCache.schema.paths;
      expect(paths.lookupKey).toBeDefined();
      expect(paths.icaoHex).toBeDefined();
      expect(paths.registration).toBeDefined();
      expect(paths.status).toBeDefined();
      expect(paths.isMilitary).toBeDefined();
      expect(paths.expiresAt).toBeDefined();
      expect(paths.source).toBeDefined();
    });

    it("has required status enum constraints", () => {
      const statusPath = AircraftCache.schema.path("status") as {
        options?: { enum?: string[] };
      };
      expect(statusPath.options?.enum).toEqual(["found", "partial_hex_match", "not_found"]);
    });

    it("has required source enum constraints", () => {
      const sourcePath = AircraftCache.schema.path("source") as {
        options?: { enum?: string[] };
      };
      expect(sourcePath.options?.enum).toEqual([
        "hexdb+planespotters",
        "icao_prefix_fallback",
        "none",
      ]);
    });

    it("has TTL index configuration on expiresAt", () => {
      const expiresAtPath = AircraftCache.schema.path("expiresAt") as {
        options?: { index?: { expires?: number } | boolean };
      };
      expect(expiresAtPath.options?.index).toEqual({ expires: 0 });
    });
  });

  describe("IcaoAllocationPrefix model", () => {
    it("is defined and registered as a model", () => {
      expect(IcaoAllocationPrefix).toBeDefined();
      expect(IcaoAllocationPrefix.modelName).toBe("IcaoAllocationPrefix");
    });

    it("has expected schema paths", () => {
      const paths = IcaoAllocationPrefix.schema.paths;
      expect(paths.startInt).toBeDefined();
      expect(paths.endInt).toBeDefined();
      expect(paths.startHex).toBeDefined();
      expect(paths.endHex).toBeDefined();
      expect(paths.country).toBeDefined();
      expect(paths.countryCode).toBeDefined();
      expect(paths.isMilitary).toBeDefined();
    });

    it("has indexes configured", () => {
      const indexes = IcaoAllocationPrefix.schema.indexes();
      const hasCompoundIndex = indexes.some(([idx]) => idx.startInt === 1 && idx.endInt === 1);
      expect(hasCompoundIndex).toBe(true);
    });
  });
});
