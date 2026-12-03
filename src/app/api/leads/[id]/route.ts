import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { leadSchema, leadStatusSchema } from "@/lib/validations";
import {
  requireApiUser,
  serverErrorResponse,
  validationErrorResponse,
} from "@/lib/api-helpers";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, company: true } },
      },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    return NextResponse.json({
      lead: {
        ...lead,
        createdAt: lead.createdAt.toISOString(),
      },
    });
  } catch {
    return serverErrorResponse("Failed to fetch lead.");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    // Allow quick status-only updates as well as full lead edits
    const isStatusOnly =
      Object.keys(body).length === 1 && typeof body.status === "string";

    if (isStatusOnly) {
      const { status } = leadStatusSchema.parse(body);
      const updated = await prisma.lead.update({
        where: { id },
        data: { status },
        include: {
          customer: { select: { id: true, name: true, company: true } },
        },
      });
      return NextResponse.json({
        lead: { ...updated, createdAt: updated.createdAt.toISOString() },
      });
    }

    const data = leadSchema.parse(body);
    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
    });
    if (!customer) {
      return NextResponse.json(
        { error: "Selected customer does not exist." },
        { status: 400 }
      );
    }

    const updated = await prisma.lead.update({
      where: { id },
      data,
      include: {
        customer: { select: { id: true, name: true, company: true } },
      },
    });

    return NextResponse.json({
      lead: { ...updated, createdAt: updated.createdAt.toISOString() },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Failed to update lead.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.lead.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    await prisma.lead.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return serverErrorResponse("Failed to delete lead.");
  }
}
