import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { ServiceError } from "@/lib/services/errors";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { registerSchema } from "@/lib/validations/auth.schema";
import { UserModel } from "@/models";

export async function POST(request: Request) {
  try {
    const raw = await parseJsonBody(request);
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      throw new ServiceError(
        400,
        "Invalid registration data.",
        formatZodFieldErrors(parsed.error),
      );
    }

    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await UserModel.exists({ email });
    if (existing) {
      throw new ServiceError(409, "An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const created = await UserModel.create({
      name: parsed.data.name,
      email,
      password: passwordHash,
      role: "USER",
      wishlist: [],
    });

    return NextResponse.json(
      {
        user: {
          id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
