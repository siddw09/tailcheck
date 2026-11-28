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

  const items = await listLiveryAssets();
  return NextResponse.json({ status: "ok", items }, { status: 200 });
}
