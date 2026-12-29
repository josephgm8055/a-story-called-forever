import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { AdminAuthError } from "@/lib/auth/require-admin";

export function jsonError(
  message: string,
  status: number,
  code?: string,
  details?: Record<string, unknown>,
) {
  return NextResponse.json(
    {
      error: message,
      ...(code ? { code } : {}),
      ...(details ? { details } : {}),
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export function jsonValidationError(error: ZodError) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    fieldErrors[key] ??= [];
    fieldErrors[key].push(issue.message);
  }
  return NextResponse.json(
    {
      error: error.issues[0]?.message ?? "Please review your submitted details.",
      code: "VALIDATION_ERROR",
      fieldErrors,
    },
    {
      status: 400,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export function handleAdminError(error: unknown) {
  if (error instanceof AdminAuthError) {
    return jsonError(error.message, error.status, error.code);
  }
  console.error("[admin-api-error]", error);
  return jsonError("Unable to complete this administration request.", 500, "INTERNAL_ERROR");
}

export function mapRsvpRpcError(message: string) {
  if (message.includes("INVALID_TOKEN")) {
    return jsonError(
      "This invitation link is invalid or has been replaced.",
      404,
      "INVALID_TOKEN",
    );
  }
  if (message.includes("RSVP_CLOSED")) {
    return jsonError("RSVP responses are currently closed.", 403, "RSVP_CLOSED");
  }
  if (message.includes("RSVP_DEADLINE_PASSED")) {
    return jsonError("The RSVP deadline has passed.", 403, "RSVP_DEADLINE_PASSED");
  }
  if (message.includes("EVENT_NOT_INVITED")) {
    return jsonError(
      "Your invitation does not include this event.",
      403,
      "EVENT_NOT_INVITED",
    );
  }
  if (message.includes("SEAT_LIMIT_EXCEEDED") || message.includes("INVALID_GUEST_COUNT")) {
    return jsonError(
      "The requested guest count exceeds the reserved seats for your household.",
      400,
      "SEAT_LIMIT_EXCEEDED",
    );
  }
  return jsonError("Unable to record your RSVP right now.", 500, "RSVP_ERROR");
}

export function safeJsonResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
