import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { checkoutSchema } from "@/lib/validators";
import { getSession } from "@/lib/session";
import { asyncHandler } from "@/lib/asyncHandler";
import { errorResponse, successResponse, zodErrors } from "@/lib/apiResponse";

export const GET = asyncHandler(async () => {
  const session = await getSession();
  if (!session) return errorResponse("Unauthorized", 401);
  await connectDB();
  const filter = session.role === "admin" ? {} : { user: session.id };
  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return successResponse({
    orders: orders.map((o) => ({
      _id: String(o._id),
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
      itemCount: o.items?.length || 0,
    })),
  }, "Orders loaded");
}, "Unable to load orders");

export const POST = asyncHandler(async (request: Request) => {
  const session = await getSession();
  if (!session) return errorResponse("Please log in to place an order", 401);
  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("Invalid checkout data", 400, zodErrors(parsed.error));
  }
  const { items, shippingAddress, paymentMethod, note } = parsed.data;
  await connectDB();

  const ids = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids }, active: true });
  const map = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  let subtotal = 0;
  for (const item of items) {
    if (!mongoose.isValidObjectId(item.productId)) {
      return errorResponse("Invalid product in cart", 400);
    }
    const p = map.get(item.productId);
    if (!p) return errorResponse("A product in your cart is unavailable", 400);
    if (p.stock < item.quantity) {
      return errorResponse(`Insufficient stock for ${p.name}`, 400);
    }
    orderItems.push({
      product: p._id,
      name: p.name,
      slug: p.slug,
      image: p.image,
      price: p.price,
      quantity: item.quantity,
    });
    subtotal += p.price * item.quantity;
  }

  for (const item of items) {
    const r = await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (r.modifiedCount === 0) {
      return errorResponse("Stock changed while placing order. Please retry.", 409);
    }
  }

  const shipping = subtotal >= 999 ? 0 : 79;
  const total = subtotal + shipping;
  const order = await Order.create({
    user: session.id,
    items: orderItems,
    shippingAddress,
    subtotal,
    shipping,
    total,
    paymentMethod,
    note,
    status: "placed",
  });

  return successResponse({ orderId: String(order._id) }, "Order placed", 201);
}, "Unable to place order");
