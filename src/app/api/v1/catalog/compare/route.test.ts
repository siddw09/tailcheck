import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

describe("GET /api/v1/catalog/compare", () => {
  it("returns 200 with cross-body comparison metrics for valid slugs", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/catalog/compare?a=a321neo&b=a350-900",
      { headers: { "x-forwarded-for": "10.0.0.51" } }
    );
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.isCrossBodyType).toBe(true);
    expect(body.metrics.length).toBeGreaterThanOrEqual(6);
    expect(body.attributes.length).toBeGreaterThanOrEqual(5);
  });

  it("returns 400 for invalid slug characters", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/catalog/compare?a=BAD_SLUG!&b=a350-900",
      { headers: { "x-forwarded-for": "10.0.0.52" } }
    );
    const res = await GET(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.status).toBe("invalid_input");
  });

  it("returns 404 when a requested aircraft slug does not exist", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/catalog/compare?a=unknown-plane&b=a350-900",
      { headers: { "x-forwarded-for": "10.0.0.53" } }
    );
    const res = await GET(req);
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.status).toBe("not_found");
  });
});
