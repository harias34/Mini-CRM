import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/crm-data";
import { requireApiUser, serverErrorResponse } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch {
    return serverErrorResponse("Failed to load dashboard statistics.");
  }
}
