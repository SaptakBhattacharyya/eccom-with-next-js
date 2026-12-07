"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import { UserModel } from "@/models";
import type { ActionResult } from "@/types";

export async function registerUserAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the highlighted registration fields.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await UserModel.exists({ email });
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["This email is already registered."] },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await UserModel.create({
      name: parsed.data.name,
      email,
      password: passwordHash,
      role: "USER",
      wishlist: [],
    });

    return {
      success: true,
      message: "Account created! You can now sign in.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }
}

export async function loginCredentialsAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your email and password.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Authentication failed. Please try again.",
    };
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirect: false });
}
