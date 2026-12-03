import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { listActivities } from "@/lib/crm-data";
import { activitySchema } from "@/lib/validations";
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
    const customerId = searchParams.get("customerId") ?? undefined;
    const type = searchParams.get("type") ?? undefined;
    const search = searchParams.get("search") ?? undefined;

    const activities = await listActivities({ customerId, type, search });
    return NextResponse.json({ activities });
  } catch {
    return serverErrorResponse("Failed to fetch activities.");
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const data = activitySchema.parse(body);

    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
    });
    if (!customer) {
      return NextResponse.json(
        { error: "Selected customer does not exist." },
        { status: 400 }
      );
    }

    const parsedDate = data.activityDate
      ? new Date(data.activityDate)
      : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid activity date." },
        { status: 400 }
      );
    }

    const activity = await prisma.activity.create({
      data: {
        customerId: data.customerId,
        type: data.type,
        description: data.description,
        activityDate: parsedDate,
      },
      include: {
        customer: { select: { id: true, name: true, company: true } },
      },
    });

    return NextResponse.json(
      {
        activity: {
          ...activity,
          activityDate: activity.activityDate.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Failed to create activity.");
  }
}
