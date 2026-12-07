import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { revalidateProductCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import {
  productFormSchema,
  productUpdateSchema,
} from "@/lib/validations/product.schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new ServiceError(401, "Authentication required.");
    if (session.role !== "ADMIN")
      throw new ServiceError(403, "Admin privileges required.");

    const raw = await parseJsonBody(request);
    const parsed = productFormSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid product payload.",
        formatZodFieldErrors(parsed.error),
      );
    }

    const { id } = await params;
    const product = await updateProduct(id, parsed.data);
    revalidateProductCaches(product.id, product.slug);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new ServiceError(401, "Authentication required.");
    if (session.role !== "ADMIN")
      throw new ServiceError(403, "Admin privileges required.");

    const raw = await parseJsonBody(request);
    const parsed = productUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid product update payload.",
        formatZodFieldErrors(parsed.error),
      );
    }

    const { id } = await params;
    const product = await updateProduct(id, parsed.data);
    revalidateProductCaches(product.id, product.slug);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) throw new ServiceError(401, "Authentication required.");
    if (session.role !== "ADMIN")
      throw new ServiceError(403, "Admin privileges required.");

    const { id } = await params;
    const { slug } = await deleteProduct(id);
    revalidateProductCaches(id, slug);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
