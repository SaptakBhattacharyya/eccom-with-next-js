import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ServiceError } from "@/lib/services/errors";
import { UserModel } from "@/models";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }

    await connectToDatabase();
    const user = await UserModel.findById(session.id, { wishlist: 1 }).lean();
    const wishlist = (user?.wishlist ?? []).map((id) => id.toString());
    return NextResponse.json({ wishlist }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }

    const body = (await parseJsonBody(request)) as { productId?: string };
    const productId = body.productId;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      throw new ServiceError(400, "Invalid product ID.");
    }

    await connectToDatabase();
    const user = await UserModel.findById(session.id);
    if (!user) {
      throw new ServiceError(404, "User not found.");
    }

    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(new mongoose.Types.ObjectId(productId));
    }

    await user.save();
    return NextResponse.json(
      {
        wishlisted: !exists,
        wishlist: user.wishlist.map((id) => id.toString()),
      },
      { status: 200 },
    );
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

    const body = (await parseJsonBody(request)) as { productIds?: string[] };
    const incomingIds = Array.isArray(body.productIds) ? body.productIds : [];

    await connectToDatabase();
    const user = await UserModel.findById(session.id);
    if (!user) {
      throw new ServiceError(404, "User not found.");
    }

    const merged = new Set(user.wishlist.map((id) => id.toString()));
    for (const id of incomingIds) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        merged.add(id);
      }
    }

    user.wishlist = Array.from(merged).map(
      (id) => new mongoose.Types.ObjectId(id),
    );
    await user.save();

    return NextResponse.json(
      { wishlist: user.wishlist.map((id) => id.toString()) },
      { status: 200 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
