import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";
import {
  requireApiUser,
  serverErrorResponse,
  validationErrorResponse,
} from "@/lib/api-helpers";
import { passwordChangeSchema, profileUpdateSchema } from "@/lib/validations";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  return NextResponse.json({ user: auth.user });
}

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();

    if (body.action === "change-password") {
      const { currentPassword, newPassword } = passwordChangeSchema.parse(body);

      const userRecord = await prisma.user.findUnique({
        where: { id: auth.user.id },
      });
      if (!userRecord) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }

      const isCurrentValid = await verifyPassword(
        currentPassword,
        userRecord.passwordHash
      );
      if (!isCurrentValid) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: auth.user.id },
        data: { passwordHash },
      });

      return NextResponse.json({ message: "Password updated successfully." });
    }

    const { name, email } = profileUpdateSchema.parse(body);
    const normalizedEmail = email.toLowerCase();

    const duplicate = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: { id: auth.user.id },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "Another account is already using that email." },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: auth.user.id },
      data: { name, email: normalizedEmail },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return NextResponse.json({
      user: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    return serverErrorResponse("Unable to update account settings.");
  }
}
