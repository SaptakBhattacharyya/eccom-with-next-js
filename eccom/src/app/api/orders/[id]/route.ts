import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { revalidateOrderCaches, revalidateProductCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import {
  getOrderByIdAuthorized,
  updateOrderStatusAdmin,
} from "@/lib/services/order.service";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }
    const { id } = await params;
    const order = await getOrderByIdAuthorized(id, session);
    return NextResponse.json({ order }, { status: 200 });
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
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }
    if (session.role !== "ADMIN") {
      throw new ServiceError(403, "Admin privileges required.");
    }

    const raw = await parseJsonBody(request);
    const parsed = orderStatusUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid order status payload.",
        formatZodFieldErrors(parsed.error),
      );
    }

    const { id } = await params;
    const order = await updateOrderStatusAdmin(
      id,
      session,
      parsed.data.status,
      parsed.data.note,
    );
    revalidateOrderCaches(id);
    if (order.status === "CANCELLED" || order.status === "RETURNED") {
      revalidateProductCaches();
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
