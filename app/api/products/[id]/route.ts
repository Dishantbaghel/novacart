import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validators";
import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";

export const PUT = asyncHandler(async (request: Request, ctx: RouteContext<"/api/products/[id]">) => {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return errorResponse("Unauthorized", 401);
  }
  const { id } = await ctx.params;
  const body = await request.json();
  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return errorResponse("Invalid input", 400, zodErrors(parsed.error));
  }
  await connectDB();
  const updated = await Product.findByIdAndUpdate(id, parsed.data, { new: true });
  if (!updated) return errorResponse("Not found", 404);
  return successResponse({ ok: true }, "Product updated");
}, "Unable to update product");

export const DELETE = asyncHandler(async (_request: Request, ctx: RouteContext<"/api/products/[id]">) => {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return errorResponse("Unauthorized", 401);
  }
  const { id } = await ctx.params;
  await connectDB();
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) return errorResponse("Not found", 404);
  return successResponse({ ok: true }, "Product deleted");
}, "Unable to delete product");
