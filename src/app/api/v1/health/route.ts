import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";

export const dynamic = "force-dynamic";

export async function GET() {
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
