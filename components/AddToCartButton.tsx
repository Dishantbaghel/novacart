"use client";

import { useState } from "react";
import { addToCart, type CartItem } from "@/lib/cart";

export function AddToCartButton({
  product,
  className,
}: {
  product: CartItem;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function add() {
    setBusy(true);
    setError("");
    try {
      await addToCart(product);
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add to cart.");
    } finally {
      setBusy(false);
    }
  }

  const outOfStock = product.stock <= 0;

  return (
    <div>
      <button
        onClick={add}
        disabled={outOfStock || busy}
        className={className || "btn btn-primary w-full"}
      >
        {outOfStock ? "Out of stock" : busy ? "Adding..." : added ? "Added to cart ✓" : "Add to cart"}
      </button>
      {error && <p className="notice notice-error mt-3">{error}</p>}
    </div>
  );
}
