import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import {
  getUserCart,
  mergeUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { ServiceError } from "@/lib/services/errors";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { cartSyncPayloadSchema } from "@/lib/validations/order.schema";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }
    const items = await getUserCart(session.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }

    const raw = (await parseJsonBody(request)) as {
      mode?: "merge" | "replace";
      items?: unknown;
    };

    const parsed = cartSyncPayloadSchema.safeParse({ items: raw?.items ?? [] });
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid cart items payload.",
        formatZodFieldErrors(parsed.error),
      );
    }

    const mode = raw?.mode === "merge" ? "merge" : "replace";
    const items =
      mode === "merge"
        ? await mergeUserCart(session.id, parsed.data.items)
        : await replaceUserCart(session.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
