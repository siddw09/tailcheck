import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { listLiveryAssets } from "@/lib/aviation/livery-service";

export async function GET(request: NextRequest) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit(`liveries:${ip}`, 60);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        error: "Rate limit exceeded. Retry shortly.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rate.resetMs / 1000)) },
      }
    );
  }

  try {
    const items = await listLiveryAssets();
    return NextResponse.json({ status: "ok", items }, { status: 200 });
  } catch (err) {
    console.error("[api/v1/liveries] Failed:", err);
    return NextResponse.json(
      { status: "error", error: "Unable to load 3D livery assets." },
      { status: 500 }
    );
  }
}
