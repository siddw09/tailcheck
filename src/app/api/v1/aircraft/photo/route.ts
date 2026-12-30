import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveAircraftPhoto } from "@/lib/aviation/photo-service";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const PhotoQuerySchema = z.object({
  hex: z.string().max(12).optional(),
  reg: z.string().max(16).optional(),
  type: z.string().max(10).optional(),
});

export async function GET(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const limit = checkRateLimit(`photo:${ip}`, 120, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        error: "Too many photo requests. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(limit.resetMs / 1000)),
        },
      }
    );
  }

  const parsed = PhotoQuerySchema.safeParse({
    hex: req.nextUrl.searchParams.get("hex") ?? undefined,
    reg: req.nextUrl.searchParams.get("reg") ?? undefined,
    type: req.nextUrl.searchParams.get("type") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error: "Invalid photo lookup parameters.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await resolveAircraftPhoto(parsed.data);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("[GET /api/v1/aircraft/photo]", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to resolve aircraft photo right now.",
      },
      { status: 500 }
    );
  }
}
