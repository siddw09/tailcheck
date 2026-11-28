import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { compareCatalogModels } from "@/lib/aviation/catalog-service";

const SlugSchema = z
  .string({ error: "Aircraft slug is required." })
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/, {
    error: "Invalid aircraft slug format.",
  });

const CompareQuerySchema = z.object({
  a: SlugSchema,
  b: SlugSchema,
});

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`compare:${ip}`, {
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
  const parsed = CompareQuerySchema.safeParse({
    a: sp.get("a") ?? "",
    b: sp.get("b") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error: parsed.error.issues[0]?.message ?? "Invalid comparison slugs.",
      },
      { status: 400 }
    );
  }

  const comparison = await compareCatalogModels(parsed.data.a, parsed.data.b);
  if (!comparison) {
    return NextResponse.json(
      {
        status: "not_found",
        error: "One or both aircraft models were not found.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json(comparison, { status: 200 });
}
