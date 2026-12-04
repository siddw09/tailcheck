import { NextRequest, NextResponse } from "next/server";
import { normalizeAircraftQuery } from "@/lib/aviation/normalize";
import { lookupAircraft } from "@/lib/aviation/lookup-service";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const rateLimit = checkRateLimit(`lookup:${clientIp}`, 30, 60_000);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        error: "Rate limit exceeded. Retry shortly.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(rateLimit.resetMs / 1000)),
        },
      }
    );
  }

  const rawQuery = request.nextUrl.searchParams.get("q");
  const normalized = normalizeAircraftQuery(rawQuery);

  if (!normalized.ok) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error: normalized.error,
      },
      { status: 400 }
    );
  }

  try {
    const result = await lookupAircraft(normalized.data);

    if (result.status === "not_found") {
      return NextResponse.json(result, { status: 404 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[api/v1/aircraft/lookup] Lookup failed:", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to complete aircraft lookup.",
      },
      { status: 500 }
    );
  }
}
