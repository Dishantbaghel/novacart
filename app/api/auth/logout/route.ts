import { clearSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { successResponse } from "@/lib/apiResponse";

export const POST = asyncHandler(async () => {
  await clearSession();
  return successResponse({ ok: true }, "Logged out");
});
