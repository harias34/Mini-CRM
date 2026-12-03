import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSessionUser } from "@/lib/auth";
import type { User } from "@/types/crm";

/**
 * Ensures an API route handler is called by an authenticated user.
 * Returns either { user } or { errorResponse } with HTTP 401.
 */
export async function requireApiUser(): Promise<
  { user: User; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export function validationErrorResponse(error: ZodError): NextResponse {
  const firstIssue = error.issues[0];
  return NextResponse.json(
    {
      error: firstIssue?.message || "Validation failed.",
      issues: error.issues,
    },
    { status: 400 }
  );
}

export function serverErrorResponse(
  message = "An unexpected server error occurred."
): NextResponse {
  return NextResponse.json({ error: message }, { status: 500 });
}
