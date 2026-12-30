import "server-only";
import { connectDB } from "./db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Order } from "@/models/Order";
import { User } from "@/models/User";

export type ProductCard = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  stock: number;
  featured: boolean;
  category: { _id: string; name: string; slug: string } | null;
};

type LeanCategory = { _id: unknown; name: string; slug: string; description?: string };
type LeanProduct = {
  _id: unknown; name: string; slug: string; description: string; price: number;
  compareAtPrice?: number; image: string; stock: number; featured: boolean; active?: boolean;
  category?: LeanCategory | null;
};

function mapProduct(p: LeanProduct): ProductCard {
  return {
    _id: String(p._id),
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? undefined,
    image: p.image,
    stock: p.stock,
    featured: p.featured,
    category: p.category
      ? { _id: String(p.category._id), name: p.category.name, slug: p.category.slug }
      : null,
  };
}

export async function getCategories() {
  await connectDB();
  const cats = await Category.find().sort({ name: 1 }).lean();
  return cats.map((c) => ({
    _id: String(c._id),
    name: c.name,
    slug: c.slug,
    description: c.description || "",
  }));
}

export async function getProducts(opts?: {
  category?: string;
  q?: string;
  featured?: boolean;
  limit?: number;
}) {
  await connectDB();
  const filter: Record<string, unknown> = { active: true };
  if (opts?.featured) filter.featured = true;
  if (opts?.q) filter.name = { $regex: opts.q, $options: "i" };
  if (opts?.category) {
    const cat = await Category.findOne({ slug: opts.category }).lean();
    if (cat) filter.category = cat._id;
    else return [];
  }
  let query = Product.find(filter).populate("category", "name slug").sort({ createdAt: -1 });
  if (opts?.limit) query = query.limit(opts.limit);
  const products = await query.lean();
  return products.map((p) => mapProduct(p as unknown as LeanProduct));
}

export async function getProductBySlug(slug: string) {
  await connectDB();
  const p = await Product.findOne({ slug, active: true }).populate("category", "name slug").lean();
  return p ? mapProduct(p as unknown as LeanProduct) : null;
}

export async function getProductById(id: string) {
  await connectDB();
  const p = await Product.findById(id).populate("category", "name slug").lean();
  return p ? mapProduct(p as unknown as LeanProduct) : null;
}

type LeanOrderItem = { product: unknown; name: string; slug: string; image: string; price: number; quantity: number };
type LeanOrder = {
  _id: unknown; items: LeanOrderItem[]; subtotal: number; shipping: number; total: number;
  status: string; paymentMethod: string; createdAt?: Date; shippingAddress: unknown; note?: string;
  user?: { name: string; email: string };
};

function mapOrder(o: LeanOrder) {
  return {
    _id: String(o._id),
    items: o.items.map((i) => ({ ...i, product: String(i.product) })),
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
    status: o.status,
    paymentMethod: o.paymentMethod,
    createdAt: o.createdAt?.toISOString?.() ?? String(o.createdAt),
    shippingAddress: o.shippingAddress as {
      fullName: string; phone: string; line1: string; line2?: string;
      city: string; state: string; pincode: string;
    },
    note: o.note || "",
  };
}

export async function getOrdersForUser(userId: string) {
  await connectDB();
  const orders = await Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
  return orders.map((o) => mapOrder(o as unknown as LeanOrder));
}

export async function getOrderByIdForUser(orderId: string, userId: string) {
  await connectDB();
  const o = await Order.findOne({ _id: orderId, user: userId }).lean();
  if (!o) return null;
  return mapOrder(o as unknown as LeanOrder);
}

export async function getAdminStats() {
  await connectDB();
  const [productCount, orderCount, userCount, revenueAgg, recentOrders] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.find().sort({ createdAt: -1 }).limit(6).populate("user", "name email").lean(),
  ]);
  return {
    productCount,
    orderCount,
    userCount,
    revenue: revenueAgg[0]?.total || 0,
    recentOrders: recentOrders.map((o) => {
      const lo = o as unknown as LeanOrder;
      return {
        _id: String(lo._id),
        total: lo.total,
        status: lo.status,
        createdAt: lo.createdAt?.toISOString?.() ?? String(lo.createdAt),
        customer: lo.user ? { name: lo.user.name, email: lo.user.email } : null,
        itemCount: lo.items?.length || 0,
      };
    }),
  };
}

export async function getAllOrders() {
  await connectDB();
  const orders = await Order.find().sort({ createdAt: -1 }).populate("user", "name email").lean();
  return orders.map((o) => {
    const lo = o as unknown as LeanOrder;
    return {
      _id: String(lo._id),
      total: lo.total,
      status: lo.status,
      paymentMethod: lo.paymentMethod,
      createdAt: lo.createdAt?.toISOString?.() ?? String(lo.createdAt),
      customer: lo.user ? { name: lo.user.name, email: lo.user.email } : null,
      itemCount: lo.items?.length || 0,
    };
  });
}

export async function getAllProductsAdmin() {
  await connectDB();
  const products = await Product.find().populate("category", "name slug").sort({ createdAt: -1 }).lean();
  return products.map((p) => {
    const lp = p as unknown as LeanProduct;
    return { ...mapProduct(lp), active: lp.active !== false };
  });
}
