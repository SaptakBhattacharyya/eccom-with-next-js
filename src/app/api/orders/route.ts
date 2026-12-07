import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { ServiceError } from "@/lib/services/errors";
import {
  getAllOrdersAdmin,
  getOrdersForUser,
} from "@/lib/services/order.service";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }

    const orders =
      session.role === "ADMIN"
        ? await getAllOrdersAdmin()
        : await getOrdersForUser(session.id);

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
