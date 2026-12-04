import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getLiveAircraftStatus } from "@/lib/aviation/live-service";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const HexParamSchema = z
  .string({ error: "Provide a valid 6-character ICAO24 hex code." })
  .trim()
  .toUpperCase()
  .transform((val) => (val.startsWith("0X") ? val.slice(2) : val))
  .refine((val) => /^[0-9A-F]{6}$/.test(val), {
    error: "Enter a valid 6-character ICAO24 hex code (e.g. 4010EE).",
  });

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ hex: string }> }
) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit(`live:${ip}`, 60);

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

  const { hex: rawHex } = await context.params;
  const parsed = HexParamSchema.safeParse(rawHex);

  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error:
          parsed.error.issues[0]?.message ??
          "Enter a valid 6-character ICAO24 hex code.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await getLiveAircraftStatus(parsed.data);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Live aircraft lookup failed:", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to fetch live aircraft telemetry.",
      },
      { status: 500 }
    );
  }
}
