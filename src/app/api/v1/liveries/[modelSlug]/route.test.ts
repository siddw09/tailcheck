import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

describe("GET /api/v1/liveries/[modelSlug]", () => {
  it("returns 200 with Airbus A350-900 liveries including Air India", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/liveries/airbus-a350-900",
      { headers: { "x-forwarded-for": "10.0.0.71" } }
    );
    const res = await GET(req, {
      params: Promise.resolve({ modelSlug: "airbus-a350-900" }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.asset.icaoTypeCode).toBe("A359");
    expect(
      body.asset.liveries.some(
        (l: { airlineName: string }) => l.airlineName === "Air India"
      )
    ).toBe(true);
  });

  it("returns 400 for invalid model slug format", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/liveries/BAD_SLUG!",
      { headers: { "x-forwarded-for": "10.0.0.72" } }
    );
    const res = await GET(req, {
      params: Promise.resolve({ modelSlug: "BAD_SLUG!" }),
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.status).toBe("invalid_input");
  });

  it("returns 404 when model slug does not exist", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/liveries/nonexistent-jet",
      { headers: { "x-forwarded-for": "10.0.0.73" } }
    );
    const res = await GET(req, {
      params: Promise.resolve({ modelSlug: "nonexistent-jet" }),
    });
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.status).toBe("not_found");
  });
});
