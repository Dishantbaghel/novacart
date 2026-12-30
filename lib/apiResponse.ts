import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  errors: string[];
};

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export function successResponse<T>(
  data: T,
  message = "Operation successful",
  status = 200
) {
  return NextResponse.json({
    success: true,
    message,
    data,
  } satisfies ApiSuccessResponse<T>, { status, headers: NO_STORE_HEADERS });
}

export function errorResponse(
  message = "Something went wrong",
  status = 500,
  errors: string[] = []
) {
  return NextResponse.json({
    success: false,
    message,
    errors,
  } satisfies ApiErrorResponse, { status, headers: NO_STORE_HEADERS });
}

export function zodErrors(error: ZodError): string[] {
  return error.issues.map((issue) =>
    issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message
  );
}
