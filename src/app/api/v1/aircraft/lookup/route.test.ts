import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as getHealth } from "@/app/api/v1/health/route";
import { GET as getLookup } from "@/app/api/v1/aircraft/lookup/route";
import { resetRateLimiter } from "@/lib/rate-limit";

const mockConnect = vi.fn();
const mockLookup = vi.fn();

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: () => mockConnect(),
}));

vi.mock("@/lib/aviation/lookup-service", () => ({
  lookupAircraft: (...args: unknown[]) => mockLookup(...args),
}));

describe("API Route Handlers (v1)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimiter();
  });

  describe("GET /api/v1/health", () => {
    it("returns 200 when database is connected", async () => {
      mockConnect.mockResolvedValueOnce({ connection: { readyState: 1 } });

      const res = await getHealth();
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.ok).toBe(true);
      expect(body.db).toBe("connected");
      expect(typeof body.timestamp).toBe("string");
    });

    it("returns 503 when database connection fails", async () => {
      mockConnect.mockRejectedValueOnce(new Error("Connection refused"));

      const res = await getHealth();
      const body = await res.json();

      expect(res.status).toBe(503);
      expect(body).toEqual({ ok: false, db: "disconnected" });
    });
  });

  describe("GET /api/v1/aircraft/lookup", () => {
    it("returns 400 on missing or invalid query without calling lookup service", async () => {
      const req = new NextRequest(
        "http://localhost:3000/api/v1/aircraft/lookup?q=<script>"
      );
      const res = await getLookup(req);
      const body = await res.json();

      expect(res.status).toBe(400);
      expect(body).toEqual({
        status: "invalid_input",
        error: "Enter a valid 6-character ICAO hex or tail registration.",
      });
      expect(mockLookup).not.toHaveBeenCalled();
    });

    it("returns 200 on found aircraft", async () => {
      mockLookup.mockResolvedValueOnce({
        status: "found",
        queryType: "hex",
        source: "cache",
        aircraft: {
          icaoHex: "4010EE",
          registration: "G-EZBZ",
          operator: "easyJet Airline",
          operatorCode: "EZY",
          country: "United Kingdom",
          countryCode: "GB",
          isMilitary: false,
          manufacturer: "Airbus",
          model: "A319 111",
          icaoTypeCode: "A319",
          photo: null,
        },
      });

      const req = new NextRequest(
        "http://localhost:3000/api/v1/aircraft/lookup?q=0x4010ee"
      );
      const res = await getLookup(req);
      const body = await res.json();

      expect(res.status).toBe(200);
      expect(body.status).toBe("found");
      expect(body.aircraft.icaoHex).toBe("4010EE");
    });

    it("returns 404 when aircraft is not found", async () => {
      mockLookup.mockResolvedValueOnce({
        status: "not_found",
        error: "No aircraft or allocation block matched.",
      });

      const req = new NextRequest(
        "http://localhost:3000/api/v1/aircraft/lookup?q=ZZ-99999"
      );
      const res = await getLookup(req);
      const body = await res.json();

      expect(res.status).toBe(404);
      expect(body).toEqual({
        status: "not_found",
        error: "No aircraft or allocation block matched.",
      });
    });

    it("enforces 30 req/min/IP rate limit and returns 429", async () => {
      mockLookup.mockResolvedValue({
        status: "not_found",
        error: "No aircraft or allocation block matched.",
      });

      for (let i = 0; i < 30; i++) {
        const req = new NextRequest(
          "http://localhost:3000/api/v1/aircraft/lookup?q=G-EZBZ",
          { headers: { "x-forwarded-for": "203.0.113.10" } }
        );
        const res = await getLookup(req);
        expect(res.status).not.toBe(429);
      }

      const limitedReq = new NextRequest(
        "http://localhost:3000/api/v1/aircraft/lookup?q=G-EZBZ",
        { headers: { "x-forwarded-for": "203.0.113.10" } }
      );
      const limitedRes = await getLookup(limitedReq);
      const body = await limitedRes.json();

      expect(limitedRes.status).toBe(429);
      expect(body).toEqual({
        status: "rate_limited",
        error: "Rate limit exceeded. Retry shortly.",
      });
    });
  });
});
