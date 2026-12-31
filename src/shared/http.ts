import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { BadRequestError, isAppError } from "./errors";

export const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export function jsonNoStore(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: NO_STORE_HEADERS });
}

export async function parseJsonBody<T>(
  request: Request,
  schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false; error: ZodError } },
): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new BadRequestError("Invalid JSON payload.", "invalid_json");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid request input.";
    throw new BadRequestError(firstIssue, "validation_error");
  }
  return parsed.data;
}

export function handleRouteError(error: unknown): NextResponse {
  if (isAppError(error)) {
    return jsonNoStore(
      { error: error.message, code: error.code },
      error.status,
    );
  }
  console.error("Unhandled API error:", error instanceof Error ? error.message : "unknown");
  return jsonNoStore(
    { error: "Internal server error.", code: "internal_error" },
    500,
  );
}
