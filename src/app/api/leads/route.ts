import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { listLeads } from "@/lib/crm-data";
import { leadSchema } from "@/lib/validations";
import {
  requireApiUser,
  serverErrorResponse,
  validationErrorResponse,
} from "@/lib/api-helpers";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    const leads = await listLeads({ search, status });
    return NextResponse.json({ leads });
  } catch {
    return serverErrorResponse("Failed to fetch leads.");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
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

    const lead = await prisma.lead.create({
      data,
      include: {
        customer: {
          select: { id: true, name: true, company: true },
        },
      },
    });

    return NextResponse.json(
      {
        lead: {
          ...lead,
          createdAt: lead.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Failed to create lead.");
  }
}
