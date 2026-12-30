import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { cartRemoveSchema } from "@/lib/validators";
import { removeCartItem } from "@/lib/cartService";

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);

  const parsed = cartRemoveSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("Invalid cart item", 400, zodErrors(parsed.error));
  }

  const items = await removeCartItem(session.id, parsed.data.productId);
  return successResponse({ items }, "Removed from cart");
}, "Unable to remove product from cart");
