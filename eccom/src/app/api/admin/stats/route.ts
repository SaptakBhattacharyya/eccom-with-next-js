import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";
import { ServiceError } from "@/lib/services/errors";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      throw new ServiceError(401, "Authentication required.");
    }
    if (session.role !== "ADMIN") {
      throw new ServiceError(403, "Admin privileges required.");
    }

    const stats = await getAdminDashboardStats();
    return NextResponse.json({ stats }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
