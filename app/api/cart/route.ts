import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse } from "@/lib/apiResponse";
import { clearCart, getCartItems } from "@/lib/cartService";

export const GET = asyncHandler(async () => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);
  const items = await getCartItems(session.id);
  return successResponse({ items }, "Cart loaded");
}, "Unable to load cart");

export const DELETE = asyncHandler(async () => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);
  await clearCart(session.id);
  return successResponse({ items: [] }, "Cart cleared");
}, "Unable to clear cart");
