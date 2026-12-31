import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { getLiveryAssetBySlug } from "@/lib/aviation/livery-service";

const ModelSlugSchema = z
  .string({ error: "Model slug is required." })
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/, {
    error: "Invalid aircraft model slug format.",
  });

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ modelSlug: string }> }
) {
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

  const { modelSlug } = await context.params;
  const parsed = ModelSlugSchema.safeParse(modelSlug);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "invalid_input",
        error: parsed.error.issues[0]?.message ?? "Invalid model slug.",
      },
      { status: 400 }
    );
  }

  try {
    const asset = await getLiveryAssetBySlug(parsed.data);
    if (!asset) {
      return NextResponse.json(
        {
          status: "not_found",
          error: "3D livery asset not found for this aircraft model.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ status: "ok", asset }, { status: 200 });
  } catch (err) {
    console.error("[api/v1/liveries/[modelSlug]] Failed:", err);
    return NextResponse.json(
      {
        status: "error",
        error: "Unable to load 3D livery asset.",
      },
      { status: 500 }
    );
  }
}
