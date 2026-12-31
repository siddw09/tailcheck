import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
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
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit(`compare:${ip}`, 60);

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

  try {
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
  } catch (err) {
    console.error("[api/v1/catalog/compare] Failed:", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to compare aircraft models.",
      },
      { status: 500 }
    );
  }
}
