import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { listCustomers } from "@/lib/crm-data";
import { customerSchema } from "@/lib/validations";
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

    const customers = await listCustomers({ search, status });
    return NextResponse.json({ customers });
  } catch {
    return serverErrorResponse("Failed to fetch customers.");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const data = customerSchema.parse(body);

    const existing = await prisma.customer.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A customer with this email already exists." },
        { status: 409 }
      );
    }

    const customer = await prisma.customer.create({
      data: {
        ...data,
        email: data.email.toLowerCase(),
      },
    });

    return NextResponse.json(
      {
        customer: {
          ...customer,
          createdAt: customer.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Failed to create customer.");
  }
}
