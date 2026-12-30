"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { cartSubtotal, readCart, writeCart, type CartItem } from "@/lib/cart";
import { formatINR } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userChecked, setUserChecked] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "cod" as "cod" | "demo",
    note: "",
  });

  useEffect(() => {
    const sync = () => {
      setItems(readCart());
      setReady(true);
    };
    sync();
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.data?.user ?? null);
        if (d.data?.user?.name) setForm((f) => ({ ...f, fullName: d.data.user.name }));
        setUserChecked(true);
      })
      .catch(() => setUserChecked(true));
  }, []);

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shipping;

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: {
            fullName: form.fullName,
            phone: form.phone,
            line1: form.line1,
            line2: form.line2,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
          },
          paymentMethod: form.paymentMethod,
          note: form.note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login?next=/checkout");
          return;
        }
        setError(data.errors?.join(" ") || data.message || "Could not place order.");
        return;
      }
      writeCart([]);
      router.push(`/orders/${data.data.orderId}?placed=1`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!ready || !userChecked) {
    return <main className="flex-1 container-shell section-pad text-[#7a7772]">Loading checkout...</main>;
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 container-shell section-pad">
        <div className="bg-white border border-[#e6e1d9] p-10 text-center max-w-2xl mx-auto">
          <p className="font-display text-3xl text-[#1a1a18] mb-3">Your cart is empty.</p>
          <p className="text-[#6f6c66] mb-7">Add some products before checking out.</p>
          <Link href="/products" className="btn btn-primary">Browse products</Link>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 container-shell section-pad">
        <div className="bg-white border border-[#e6e1d9] p-10 text-center max-w-xl mx-auto">
          <p className="font-display text-3xl text-[#1a1a18] mb-3">Sign in to checkout.</p>
          <p className="text-[#6f6c66] mb-7">You need an account to place an order and track it.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/login?next=/checkout" className="btn btn-primary">Sign in</Link>
            <Link href="/register?next=/checkout" className="btn btn-outline">Create account</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>Secure checkout</span></p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            Checkout
          </h1>
        </div>
      </div>

      <div className="container-shell section-pad grid lg:grid-cols-[1fr_400px] gap-10 items-start">
        <form onSubmit={placeOrder} className="space-y-8">
          {error && <div className="notice notice-error">{error}</div>}

          <div className="bg-white border border-[#e6e1d9] p-6 md:p-8">
            <h2 className="font-display text-[1.6rem] text-[#1a1a18] mb-6">Shipping details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="field sm:col-span-2">
                <label className="label" htmlFor="fullName">Full name</label>
                <input id="fullName" className="input" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} required minLength={2} />
              </div>
              <div className="field">
                <label className="label" htmlFor="phone">Mobile number</label>
                <input id="phone" className="input" value={form.phone} onChange={(e) => set("phone", e.target.value)} required placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" />
              </div>
              <div className="field">
                <label className="label" htmlFor="pincode">Pincode</label>
                <input id="pincode" className="input" value={form.pincode} onChange={(e) => set("pincode", e.target.value)} required placeholder="6-digit pincode" pattern="[0-9]{6}" />
              </div>
              <div className="field sm:col-span-2">
                <label className="label" htmlFor="line1">Address line 1</label>
                <input id="line1" className="input" value={form.line1} onChange={(e) => set("line1", e.target.value)} required placeholder="House no., building, street" />
              </div>
              <div className="field sm:col-span-2">
                <label className="label" htmlFor="line2">Address line 2 <span className="text-[#9a9690] font-normal">(optional)</span></label>
                <input id="line2" className="input" value={form.line2} onChange={(e) => set("line2", e.target.value)} placeholder="Area, landmark" />
              </div>
              <div className="field">
                <label className="label" htmlFor="city">City</label>
                <input id="city" className="input" value={form.city} onChange={(e) => set("city", e.target.value)} required />
              </div>
              <div className="field">
                <label className="label" htmlFor="state">State</label>
                <input id="state" className="input" value={form.state} onChange={(e) => set("state", e.target.value)} required />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#e6e1d9] p-6 md:p-8">
            <h2 className="font-display text-[1.6rem] text-[#1a1a18] mb-6">Payment method</h2>
            <div className="space-y-3">
              <label className={`flex gap-4 items-start p-4 border cursor-pointer transition-colors ${form.paymentMethod === "cod" ? "border-[#c45d2c] bg-[#fffaf8]" : "border-[#e0dbd4]"}`}>
                <input type="radio" name="paymentMethod" value="cod" checked={form.paymentMethod === "cod"} onChange={() => set("paymentMethod", "cod")} className="mt-1 accent-[#c45d2c]" />
                <div>
                  <p className="font-semibold text-[#1a1a18] text-[0.95rem]">Cash on delivery</p>
                  <p className="text-[0.84rem] text-[#6f6c66] mt-0.5">Pay when your order arrives.</p>
                </div>
              </label>
              <label className={`flex gap-4 items-start p-4 border cursor-pointer transition-colors ${form.paymentMethod === "demo" ? "border-[#c45d2c] bg-[#fffaf8]" : "border-[#e0dbd4]"}`}>
                <input type="radio" name="paymentMethod" value="demo" checked={form.paymentMethod === "demo"} onChange={() => set("paymentMethod", "demo")} className="mt-1 accent-[#c45d2c]" />
                <div>
                  <p className="font-semibold text-[#1a1a18] text-[0.95rem]">Demo online payment</p>
                  <p className="text-[0.84rem] text-[#6f6c66] mt-0.5">Simulates a successful payment for this demo.</p>
                </div>
              </label>
            </div>
            <div className="field mt-6 mb-0">
              <label className="label" htmlFor="note">Order note <span className="text-[#9a9690] font-normal">(optional)</span></label>
              <input id="note" className="input" value={form.note} onChange={(e) => set("note", e.target.value)} placeholder="Any delivery instructions?" maxLength={300} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full sm:w-auto px-10 py-4">
            {loading ? "Placing order..." : `Place order · ${formatINR(total)}`}
          </button>
        </form>

        <div className="bg-white border border-[#e6e1d9] p-6 md:p-7 lg:sticky lg:top-28">
          <h2 className="font-display text-[1.6rem] text-[#1a1a18] mb-6">In your order</h2>
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-4">
                <div className="relative w-16 h-20 bg-[#f3efe9] shrink-0 overflow-hidden">
                  <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[0.9rem] text-[#1a1a18] leading-snug">{item.name}</p>
                  <p className="text-[0.8rem] text-[#7a7772] mt-1">Qty {item.quantity}</p>
                </div>
                <p className="text-[0.9rem] text-[#1a1a18]">{formatINR(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3 text-[0.92rem] border-t border-[#e6e1d9] pt-5">
            <div className="flex justify-between"><span className="text-[#6f6c66]">Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-[#6f6c66]">Shipping</span><span>{shipping === 0 ? <span className="text-[#2f7a57]">Free</span> : formatINR(shipping)}</span></div>
            <div className="flex justify-between font-semibold text-base border-t border-[#e6e1d9] pt-4"><span>Total</span><span>{formatINR(total)}</span></div>
          </div>
        </div>
      </div>
    </main>
  );
}
