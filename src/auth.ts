import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { getServerEnv } from "@/lib/env";
import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth.schema";
import { UserModel } from "@/models";
import type { UserRole } from "@/types";

const serverEnv = getServerEnv();

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: serverEnv.authSecret,
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        await connectToDatabase();
        const email = parsed.data.email.toLowerCase();
        const user = await UserModel.findOne({ email }).lean();
        if (!user || !user.password) {
          return null;
        }

        const isValid = await bcrypt.compare(
          parsed.data.password,
          user.password,
        );
        if (!isValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: (user.role as UserRole) ?? "USER",
        };
      },
    }),
    Google({
      clientId: serverEnv.googleClientId || "google-oauth-not-configured",
      clientSecret:
        serverEnv.googleClientSecret || "google-oauth-not-configured",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const email = user.email?.toLowerCase();
        if (!email) {
          return false;
        }

        await connectToDatabase();
        const existing = await UserModel.findOne({ email });
        if (!existing) {
          const created = await UserModel.create({
            name: user.name?.trim() || email.split("@")[0],
            email,
            image: user.image ?? undefined,
            role: "USER",
            wishlist: [],
          });
          user.id = created._id.toString();
          user.role = "USER";
        } else {
          if (user.image && existing.image !== user.image) {
            existing.image = user.image;
            await existing.save();
          }
          user.id = existing._id.toString();
          user.role = (existing.role as UserRole) ?? "USER";
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      }
      return session;
    },
  },
});
