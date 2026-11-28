import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as getLiveAircraft } from "@/app/api/v1/aircraft/[hex]/live/route";
import { resetRateLimiter } from "@/lib/rate-limit";

const mockGetLiveStatus = vi.fn();

vi.mock("@/lib/aviation/live-service", () => ({
  getLiveAircraftStatus: (...args: unknown[]) => mockGetLiveStatus(...args),
}));

describe("GET /api/v1/aircraft/[hex]/live", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimiter();
  });

  it("returns 400 for invalid hex codes", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/aircraft/INVALID/live"
    );
    const res = await getLiveAircraft(req, {
      params: Promise.resolve({ hex: "INVALID" }),
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.status).toBe("invalid_input");
    expect(mockGetLiveStatus).not.toHaveBeenCalled();
  });

  it("returns 200 and strips optional 0x prefix", async () => {
    mockGetLiveStatus.mockResolvedValueOnce({
      status: "ok",
      icaoHex: "4010EE",
      isLive: true,
      checkedAt: "2026-11-28T15:00:00.000Z",
      airframe: {
        yearBuilt: 2018,
        airframeAgeYears: 8,
        operatorCode: "EZY",
        operatorName: "easyJet",
        tailLogoUrl: null,
      },
      position: {
        lat: 51.47,
        lon: -0.4543,
        altFt: 36000,
        groundSpeedKts: 450,
        trackDeg: 280,
        verticalRateFpm: 0,
        squawk: "4211",
      },
      flight: null,
      recentFlights: [],
    });

    const req = new NextRequest(
      "http://localhost:3000/api/v1/aircraft/0x4010ee/live"
    );
    const res = await getLiveAircraft(req, {
      params: Promise.resolve({ hex: "0x4010ee" }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockGetLiveStatus).toHaveBeenCalledWith("4010EE");
    expect(body.isLive).toBe(true);
  });

  it("enforces 60 req/min/IP rate limit and returns 429", async () => {
    mockGetLiveStatus.mockResolvedValue({
      status: "ok",
      icaoHex: "4010EE",
      isLive: false,
      checkedAt: "2026-11-28T15:00:00.000Z",
      airframe: {
        yearBuilt: null,
        airframeAgeYears: null,
        operatorCode: null,
        operatorName: null,
        tailLogoUrl: null,
      },
      position: null,
      flight: null,
      recentFlights: [],
    });

    for (let i = 0; i < 60; i++) {
      const req = new NextRequest(
        "http://localhost:3000/api/v1/aircraft/4010EE/live",
        { headers: { "x-forwarded-for": "203.0.113.55" } }
      );
      const res = await getLiveAircraft(req, {
        params: Promise.resolve({ hex: "4010EE" }),
      });
      expect(res.status).toBe(200);
    }

    const limitedReq = new NextRequest(
      "http://localhost:3000/api/v1/aircraft/4010EE/live",
      { headers: { "x-forwarded-for": "203.0.113.55" } }
    );
    const limitedRes = await getLiveAircraft(limitedReq, {
      params: Promise.resolve({ hex: "4010EE" }),
    });
    const body = await limitedRes.json();

    expect(limitedRes.status).toBe(429);
    expect(body.status).toBe("rate_limited");
  });
});
