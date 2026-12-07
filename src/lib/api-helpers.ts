import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { ServiceError } from "@/lib/services/errors";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ServiceError(400, "Malformed JSON request body.");
  }
}

export function handleApiError(error: unknown): NextResponse {
  unstable_rethrow(error);

  if (error instanceof ServiceError) {
    return NextResponse.json(
      {
        error: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      },
      { status: error.statusCode },
    );
  }

  console.error("[API Error]", error);
  return NextResponse.json(
    { error: "Internal server error." },
    { status: 500 },
  );
}
