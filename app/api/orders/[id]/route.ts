import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse } from "@/lib/apiResponse";

const allowedStatuses = ["placed", "paid", "processing", "shipped", "delivered", "cancelled"];

export const GET = asyncHandler(async (_request: Request, ctx: RouteContext<"/api/orders/[id]">) => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);
  const { id } = await ctx.params;
  await connectDB();
  const filter: Record<string, string> = { _id: id };
  if (session.role !== "admin") filter.user = session.id;
  const o = await Order.findOne(filter).lean();
  if (!o) return errorResponse("Not found", 404);
  const order = o as unknown as {
    _id: unknown; items: unknown[]; subtotal: number; shipping: number; total: number;
    status: string; paymentMethod: string; createdAt: Date; shippingAddress: unknown; note?: string;
  };
  return successResponse({
    order: {
      _id: String(order._id),
      items: order.items,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      status: order.status,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      shippingAddress: order.shippingAddress,
      note: order.note || "",
    },
  }, "Order loaded");
}, "Unable to load order");

export const PATCH = asyncHandler(async (request: Request, ctx: RouteContext<"/api/orders/[id]">) => {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return errorResponse("Unauthorized", 401);
  }
  const { id } = await ctx.params;
  const body = await request.json();
  const status = body?.status;
  if (!allowedStatuses.includes(status)) {
    return errorResponse("Invalid status", 400, [`Status must be one of: ${allowedStatuses.join(", ")}`]);
  }
  await connectDB();
  const updated = await Order.findByIdAndUpdate(id, { status }, { new: true });
  if (!updated) return errorResponse("Not found", 404);
  return successResponse({ ok: true }, "Order status updated");
}, "Unable to update order");
