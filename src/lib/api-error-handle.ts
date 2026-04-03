import { NextResponse } from "next/server";

interface ErrorResponseOptions {
  status?: number;
  message?: string;
  detail?: unknown;
}

/**
 * Standardized API error handler for Next.js API routes
 *
 * @param error The error object or message
 * @param options Additional options for the response
 * @returns NextResponse with appropriate error details
 */
export function handleApiError(
  error: unknown,
  options: ErrorResponseOptions = {},
) {
  const status = options.status || 500;
  const message =
    options.message ||
    (error instanceof Error ? error.message : "An unexpected error occurred");

  return NextResponse.json(
    {
      error: message,
      ...(typeof options.detail !== "undefined"
        ? { detail: options.detail }
        : {}),
      ...(process.env.NODE_ENV === "development" && error instanceof Error
        ? { stack: error.stack }
        : {}),
    },
    { status },
  );
}
