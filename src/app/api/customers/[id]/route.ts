import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomerById } from "@/lib/crm-data";
import { customerSchema } from "@/lib/validations";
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
    const customer = await getCustomerById(id);

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ customer });
  } catch {
    return serverErrorResponse("Failed to load customer details.");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const data = customerSchema.parse(body);

    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    const emailTaken = await prisma.customer.findFirst({
      where: {
        email: data.email.toLowerCase(),
        NOT: { id },
      },
    });
    if (emailTaken) {
      return NextResponse.json(
        { error: "Another customer already uses this email." },
        { status: 409 }
      );
    }

    const updated = await prisma.customer.update({
      where: { id },
      data: {
        ...data,
        email: data.email.toLowerCase(),
      },
    });

    return NextResponse.json({
      customer: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Failed to update customer.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.customer.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json(
        { error: "Customer not found." },
        { status: 404 }
      );
    }

    await prisma.customer.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return serverErrorResponse("Failed to delete customer.");
  }
}
