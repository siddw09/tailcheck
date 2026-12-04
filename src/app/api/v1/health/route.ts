import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request?: NextRequest) {
  const ip = request ? extractClientIp(request.headers) : "127.0.0.1";
  const rate = checkRateLimit(`health:${ip}`, 60);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded. Retry shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rate.resetMs / 1000)) },
      }
    );
  }

  try {
    const mongooseInstance = await connectToDatabase();
    if (mongooseInstance.connection.readyState !== 1) {
      return NextResponse.json(
        { ok: false, db: "disconnected" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        db: "connected",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, db: "disconnected" },
      { status: 503 }
    );
  }
}
