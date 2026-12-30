import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { getLiveWorldFeed } from "@/lib/aviation/live-feed-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit(`live-feed:${ip}`, 60);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        error: "Rate limit exceeded. Retry shortly.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(rate.resetMs / 1000)),
        },
      }
    );
  }

  try {
    const feed = await getLiveWorldFeed();
    return NextResponse.json(feed, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[api/v1/aircraft/live-feed] Failed:", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to fetch live world radar feed.",
      },
      { status: 500 }
    );
  }
}
