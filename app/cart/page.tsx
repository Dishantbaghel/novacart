"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cartSubtotal, readCart, writeCart, type CartItem } from "@/lib/cart";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>(() => []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readCart());
      setReady(true);
    };
    sync();
    window.addEventListener("cart:updated", sync);
    return () => window.removeEventListener("cart:updated", sync);
  }, []);

  function updateQty(productId: string, qty: number) {
    const next = items
      .map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(qty, i.stock || 99)) } : i))
      .filter((i) => i.quantity > 0);
    setItems(next);
    writeCart(next);
  }

  function remove(productId: string) {
    const next = items.filter((i) => i.productId !== productId);
    setItems(next);
    writeCart(next);
  }

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shipping;

  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>Your cart</span></p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            Shopping cart
          </h1>
        </div>
      </div>

      <div className="container-shell section-pad">
        {!ready ? (
          <p className="text-[#7a7772]">Loading cart...</p>
        ) : items.length === 0 ? (
          <div className="bg-white border border-[#e6e1d9] p-10 md:p-14 text-center max-w-2xl mx-auto">
            <p className="font-display text-3xl text-[#1a1a18] mb-3">Your cart is empty.</p>
            <p className="text-[#6f6c66] mb-7">Good things are waiting. Find something you’ll love.</p>
            <Link href="/products" className="btn btn-primary">Browse products</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-10 items-start">
            <div className="space-y-0 border-t border-[#e6e1d9]">
              {items.map((item) => (
                <div key={item.productId} className="py-6 border-b border-[#e6e1d9] flex gap-5">
                  <Link href={`/products/${item.slug}`} className="relative w-28 h-36 bg-[#f3efe9] shrink-0 overflow-hidden">
                    <Image src={item.image} alt={item.name} fill sizes="112px" className="object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-4">
                      <div>
                        <Link href={`/products/${item.slug}`} className="font-display text-[1.25rem] text-[#1a1a18] hover:text-[#c45d2c] leading-snug">
                          {item.name}
                        </Link>
                        <p className="text-[0.9rem] text-[#6f6c66] mt-1">{formatINR(item.price)}</p>
                      </div>
                      <p className="font-semibold text-[#1a1a18] shrink-0">{formatINR(item.price * item.quantity)}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#d9d4cc] bg-white">
                        <button
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center text-[#5a5854] hover:bg-[#f7f4f0]"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-[0.9rem]">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center text-[#5a5854] hover:bg-[#f7f4f0]"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => remove(item.productId)}
                        className="text-[0.82rem] text-[#7a7772] underline underline-offset-4 hover:text-[#c0392b]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#e6e1d9] p-6 md:p-7 lg:sticky lg:top-28">
              <h2 className="font-display text-[1.6rem] text-[#1a1a18] mb-6">Order summary</h2>
              <div className="space-y-3 text-[0.92rem]">
                <div className="flex justify-between gap-4">
                  <span className="text-[#6f6c66]">Subtotal</span>
                  <span className="text-[#1a1a18]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6f6c66]">Shipping</span>
                  <span className="text-[#1a1a18]">{shipping === 0 ? <span className="text-[#2f7a57]">Free</span> : formatINR(shipping)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-[0.78rem] text-[#8a8680] pt-1">Add {formatINR(999 - subtotal)} more for free delivery.</p>
                )}
                <div className="border-t border-[#e6e1d9] pt-4 mt-4 flex justify-between gap-4 font-semibold text-base">
                  <span className="text-[#1a1a18]">Total</span>
                  <span className="text-[#1a1a18]">{formatINR(total)}</span>
                </div>
              </div>
              <p className="text-[0.76rem] text-[#8a8680] mt-4">Taxes included. Shipping calculated at checkout.</p>
              <Link href="/checkout" className="btn btn-primary w-full mt-6">
                Proceed to checkout
              </Link>
              <Link href="/products" className="block text-center mt-4 text-[0.84rem] text-[#6f6c66] underline underline-offset-4 hover:text-[#1a1a18]">
                Continue shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
