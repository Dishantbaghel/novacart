import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { successResponse } from "@/lib/apiResponse";

export const GET = asyncHandler(async () => {
  const session = await getSession();
  return successResponse({
    user: session
      ? { id: session.id, name: session.name, email: session.email, role: session.role }
      : null,
  }, "Session loaded");
}, "Unable to load session");
