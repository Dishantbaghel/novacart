import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItem } from "@/lib/cart";

const MAX_QUANTITY = 20;

type ProductSnapshot = Omit<CartItem, "quantity" | "productId">;
type StoredCartItem = {
  product: unknown;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
};

function serialize(items: StoredCartItem[]): CartItem[] {
  return items.map((i) => ({
    productId: String(i.product),
    name: i.name,
    slug: i.slug,
    image: i.image,
    price: i.price,
    quantity: i.quantity,
    stock: i.stock,
  }));
}

async function snapshotsFor(ids: string[]): Promise<Map<string, ProductSnapshot>> {
  const valid = [...new Set(ids.filter((id) => mongoose.isValidObjectId(id)))];
  if (valid.length === 0) return new Map();
  const products = await Product.find({ _id: { $in: valid }, active: true }).lean();
  return new Map(
    products.map((p) => [
      String(p._id),
      { name: p.name, slug: p.slug, image: p.image, price: p.price, stock: p.stock },
    ])
  );
}

async function saveCart(userId: string, items: CartItem[]): Promise<CartItem[]> {
  await connectDB();
  const doc = await Cart.findOneAndUpdate(
    { user: userId },
    {
      $setOnInsert: { user: new mongoose.Types.ObjectId(userId) },
      $set: {
        items: items.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          name: i.name,
          slug: i.slug,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
          stock: i.stock,
        })),
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();
  return serialize((doc?.items ?? []) as StoredCartItem[]);
}

export async function getCartItems(userId: string): Promise<CartItem[]> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).lean();
  return serialize((cart?.items ?? []) as StoredCartItem[]);
}

export async function addProductToCart(
  userId: string,
  productId: string,
  quantity: number
): Promise<CartItem[] | "product_not_found" | "out_of_stock"> {
  const snapshot = (await snapshotsFor([productId])).get(productId);
  if (!snapshot) return "product_not_found";
  const max = Math.min(snapshot.stock, MAX_QUANTITY);
  if (max < 1) return "out_of_stock";

  const items = await getCartItems(userId);
  const existing = items.find((i) => i.productId === productId);
  const entry: CartItem = {
    ...snapshot,
    productId,
    quantity: Math.min((existing?.quantity ?? 0) + quantity, max),
  };
  const next = existing
    ? items.map((i) => (i.productId === productId ? entry : i))
    : [...items, entry];
  return saveCart(userId, next);
}

export async function increaseCartQuantity(
  userId: string,
  productId: string,
  amount: number
): Promise<CartItem[] | "item_not_found" | "product_not_found" | "out_of_stock"> {
  const items = await getCartItems(userId);
  const existing = items.find((i) => i.productId === productId);
  if (!existing) return "item_not_found";

  const snapshot = (await snapshotsFor([productId])).get(productId);
  if (!snapshot) return "product_not_found";
  const max = Math.min(snapshot.stock, MAX_QUANTITY);
  if (max < 1) return "out_of_stock";

  const entry: CartItem = {
    ...snapshot,
    productId,
    quantity: Math.min(existing.quantity + amount, max),
  };
  return saveCart(userId, items.map((i) => (i.productId === productId ? entry : i)));
}

export async function decreaseCartQuantity(
  userId: string,
  productId: string,
  amount: number
): Promise<CartItem[]> {
  const items = await getCartItems(userId);
  const next = items
    .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity - amount } : i))
    .filter((i) => i.quantity > 0);
  return saveCart(userId, next);
}

export async function removeCartItem(userId: string, productId: string): Promise<CartItem[]> {
  const items = await getCartItems(userId);
  return saveCart(userId, items.filter((i) => i.productId !== productId));
}

export async function mergeGuestCart(
  userId: string,
  guestItems: { productId: string; quantity: number }[]
): Promise<CartItem[]> {
  const snapshots = await snapshotsFor(guestItems.map((i) => i.productId));
  const items = await getCartItems(userId);

  for (const guest of guestItems) {
    const snapshot = snapshots.get(guest.productId);
    if (!snapshot) continue;
    const max = Math.min(snapshot.stock, MAX_QUANTITY);
    if (max < 1) continue;

    const existing = items.find((i) => i.productId === guest.productId);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + guest.quantity, max);
      existing.name = snapshot.name;
      existing.slug = snapshot.slug;
      existing.image = snapshot.image;
      existing.price = snapshot.price;
      existing.stock = snapshot.stock;
    } else {
      items.push({ ...snapshot, productId: guest.productId, quantity: Math.min(guest.quantity, max) });
    }
  }

  return saveCart(userId, items);
}

export async function clearCart(userId: string): Promise<void> {
  await connectDB();
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
}
