import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { searchCatalog } from "@/lib/aviation/catalog-service";

const CatalogQuerySchema = z.object({
  q: z
    .string()
    .max(64, { error: "Search query must be 64 characters or fewer." })
    .optional(),
  category: z
    .enum(["commercial", "fighter", "military_support", "helicopter"], {
      error: "Invalid aircraft category.",
    })
    .optional(),
  bodyType: z
    .enum(
      [
        "narrow_body",
        "wide_body",
        "regional",
        "supersonic_fighter",
        "transport",
        "rotorcraft",
      ],
      { error: "Invalid aircraft body type." }
    )
    .optional(),
  airline: z.string().max(64).optional(),
  airForce: z.string().max(64).optional(),
  page: z.coerce
    .number()
    .int()
    .min(1, { error: "Page must be >= 1." })
    .optional(),
});

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`catalog:${ip}`, {
    maxRequests: 60,
    windowMs: 60_000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        error: "Rate limit exceeded. Retry shortly.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const sp = request.nextUrl.searchParams;
  const parsed = CatalogQuerySchema.safeParse({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    bodyType: sp.get("bodyType") || undefined,
    airline: sp.get("airline") || undefined,
    airForce: sp.get("airForce") || undefined,
    page: sp.get("page") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error: parsed.error.issues[0]?.message ?? "Invalid catalog query.",
      },
      { status: 400 }
    );
  }

  const result = await searchCatalog(parsed.data);
  return NextResponse.json(result, { status: 200 });
}
