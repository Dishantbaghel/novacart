export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
};

export const CART_KEY = "novacart_cart";
export const MAX_CART_QUANTITY = 20;

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        !!i &&
        typeof i.productId === "string" &&
        typeof i.name === "string" &&
        typeof i.slug === "string" &&
        typeof i.image === "string" &&
        typeof i.price === "number" &&
        typeof i.quantity === "number" &&
        typeof i.stock === "number"
    );
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart:updated"));
}

export function cartCount(items: CartItem[]) {
  return items.reduce((n, i) => n + i.quantity, 0);
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((n, i) => n + i.price * i.quantity, 0);
}

async function mutateCart(
  endpoint: string,
  body: Record<string, unknown>,
  fallback: (cart: CartItem[]) => CartItem[]
): Promise<CartItem[]> {
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Unable to update cart. Please try again.");
  }
  if (res.ok) {
    const data = await res.json();
    if (Array.isArray(data.data?.items)) {
      const items = data.data.items as CartItem[];
      writeCart(items);
      return items;
    }
    throw new Error(data.message || "Unable to update cart.");
  }
  if (res.status !== 401) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.errors?.join(" ") || data.message || "Unable to update cart.");
  }
  const next = fallback(readCart());
  writeCart(next);
  return next;
}

export async function addToCart(product: CartItem): Promise<CartItem[]> {
  return mutateCart(
    "/api/cart/add",
    { productId: product.productId, quantity: product.quantity },
    (cart) => {
      const max = Math.min(product.stock, MAX_CART_QUANTITY);
      const existing = cart.find((i) => i.productId === product.productId);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + product.quantity, max);
        existing.stock = product.stock;
        existing.price = product.price;
        existing.name = product.name;
        existing.image = product.image;
      } else {
        cart.push({ ...product, quantity: Math.min(product.quantity, max) });
      }
      return cart;
    }
  );
}

export async function increaseCartQuantity(
  productId: string,
  amount = 1
): Promise<CartItem[]> {
  return mutateCart(
    "/api/cart/increase",
    { productId, quantity: amount },
    (cart) =>
      cart.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.quantity + amount, Math.min(i.stock, MAX_CART_QUANTITY)) }
          : i
      )
  );
}

export async function decreaseCartQuantity(
  productId: string,
  amount = 1
): Promise<CartItem[]> {
  return mutateCart(
    "/api/cart/decrease",
    { productId, quantity: amount },
    (cart) =>
      cart
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity - amount } : i))
        .filter((i) => i.quantity > 0)
  );
}

export async function removeFromCart(productId: string): Promise<CartItem[]> {
  return mutateCart("/api/cart/remove", { productId }, (cart) =>
    cart.filter((i) => i.productId !== productId)
  );
}

export async function clearStoredCart() {
  try {
    await fetch("/api/cart", { method: "DELETE" });
  } catch {
  }
  writeCart([]);
}

export async function refreshCart() {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch("/api/cart", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.data?.items)) writeCart(data.data.items as CartItem[]);
  } catch {
  }
}

export async function syncGuestCart() {
  if (typeof window === "undefined") return;
  const items = readCart();
  try {
    const res = await fetch("/api/cart/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.data?.items)) writeCart(data.data.items as CartItem[]);
  } catch {
  }
}
