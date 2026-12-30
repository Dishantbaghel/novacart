import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { cartQuantitySchema } from "@/lib/validators";
import { increaseCartQuantity } from "@/lib/cartService";

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);

  const parsed = cartQuantitySchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("Invalid quantity", 400, zodErrors(parsed.error));
  }

  const result = await increaseCartQuantity(
    session.id,
    parsed.data.productId,
    parsed.data.quantity
  );
  if (result === "item_not_found") return errorResponse("Product is not in your cart", 404);
  if (result === "product_not_found") return errorResponse("Product not found", 404);
  if (result === "out_of_stock") return errorResponse("Product is out of stock", 400);
  return successResponse({ items: result }, "Cart quantity increased");
}, "Unable to increase cart quantity");
