import { connection, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";

export async function GET() {
  await connection();

  try {
    await connectToDatabase();
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        message: error instanceof Error ? error.message : "Database unavailable",
      },
      { status: 503 },
    );
  }
}
