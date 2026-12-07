import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getReviewsForProduct } from "@/lib/services/review.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const reviews = await getReviewsForProduct(id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
