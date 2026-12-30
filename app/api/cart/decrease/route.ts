import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";
import { cartQuantitySchema } from "@/lib/validators";
import { decreaseCartQuantity } from "@/lib/cartService";

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);

  const parsed = cartQuantitySchema.safeParse(await request.json());
  if (!parsed.success) {
    return errorResponse("Invalid quantity", 400, zodErrors(parsed.error));
  }

  const items = await decreaseCartQuantity(
    session.id,
    parsed.data.productId,
    parsed.data.quantity
  );
  return successResponse({ items }, "Cart quantity decreased");
}, "Unable to decrease cart quantity");
