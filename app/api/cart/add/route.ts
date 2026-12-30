import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { cartAddSchema } from "@/lib/validators";
import { addProductToCart } from "@/lib/cartService";

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);

  const parsed = cartAddSchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("Invalid cart item", 400, zodErrors(parsed.error));
  }

  const result = await addProductToCart(
    session.id,
    parsed.data.productId,
    parsed.data.quantity
  );
  if (result === "product_not_found") return errorResponse("Product not found", 404);
  if (result === "out_of_stock") return errorResponse("Product is out of stock", 400);
  return successResponse({ items: result }, "Added to cart");
}, "Unable to add product to cart");
