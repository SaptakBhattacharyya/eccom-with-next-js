import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { revalidateReviewCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import { deleteReviewAuthorized } from "@/lib/services/review.service";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }

    const { id } = await params;
    const { productId, slug } = await deleteReviewAuthorized(id, session);
    revalidateReviewCaches(productId, slug);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
