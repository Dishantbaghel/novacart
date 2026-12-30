import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { cartSyncSchema } from "@/lib/validators";
import { mergeGuestCart } from "@/lib/cartService";

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);

  const parsed = cartSyncSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("Invalid cart items", 400, zodErrors(parsed.error));
  }

  const items = await mergeGuestCart(session.id, parsed.data.items);
  return successResponse({ items }, "Cart synchronized");
}, "Unable to sync cart");
