import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, serverErrorResponse } from "@/lib/api-helpers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.activity.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Activity not found." },
        { status: 404 }
      );
    }

    await prisma.activity.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return serverErrorResponse("Failed to delete activity.");
  }
}
