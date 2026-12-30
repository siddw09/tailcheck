import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { searchCatalog } from "@/lib/aviation/catalog-service";

const CatalogQuerySchema = z.object({
  q: z
    .string()
    .max(64, { error: "Search query must be 64 characters or fewer." })
    .optional(),
  category: z
    .enum(
      [
        "commercial_narrow",
        "commercial_wide",
        "commercial_regional",
        "cargo",
        "fighter",
        "private_jet",
        "training",
        "helicopter",
      ],
      { error: "Invalid aircraft category." }
    )
    .optional(),
  categoryGroup: z.enum(["commercial"]).optional(),
  status: z.enum(["active", "developmental", "phasing_out"]).optional(),
  bodyType: z.string().max(64).optional(),
  airline: z.string().max(64).optional(),
  airForce: z.string().max(64).optional(),
  page: z.coerce
    .number()
    .int()
    .min(1, { error: "Page must be >= 1." })
    .optional(),
});

export async function GET(request: NextRequest) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit(`catalog:${ip}`, 60);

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

  const sp = request.nextUrl.searchParams;
  const parsed = CatalogQuerySchema.safeParse({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    categoryGroup: sp.get("categoryGroup") || undefined,
    status: sp.get("status") || undefined,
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

  try {
    const result = await searchCatalog(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[api/v1/catalog/aircraft] Failed:", err);
    return NextResponse.json(
      { status: "error", error: "Unable to query aircraft catalog." },
      { status: 500 }
    );
  }
}
