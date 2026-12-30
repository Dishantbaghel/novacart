import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOrderByIdForUser } from "@/lib/data";
import { formatINR } from "@/lib/utils";

export const metadata = { title: "Order details" };

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const order = await getOrderByIdForUser(id, user.id).catch(() => null);
  if (!order) notFound();

  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>Order details</span></p>
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.2rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-3 text-[#66635d]">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      <div className="container-shell section-pad">
        {sp.placed === "1" && (
          <div className="notice notice-success mb-8">
            Order placed successfully. Thank you for shopping with NovaCart.
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_360px] gap-10 items-start">
          <div className="bg-white border border-[#e6e1d9]">
            <div className="p-5 md:p-6 border-b border-[#e6e1d9] flex items-center justify-between gap-4">
              <h2 className="font-display text-[1.4rem] text-[#1a1a18]">Items</h2>
              <span className={`status status-${order.status}`}>{order.status}</span>
            </div>
            <div className="divide-y divide-[#efeae3]">
              {order.items.map((item, idx: number) => (
                <div key={idx} className="p-5 md:p-6 flex gap-4">
                  <div className="relative w-20 h-24 bg-[#f3efe9] shrink-0 overflow-hidden">
                    <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.slug}`} className="font-display text-[1.1rem] text-[#1a1a18] hover:text-[#c45d2c]">
                      {item.name}
                    </Link>
                    <p className="text-[0.84rem] text-[#7a7772] mt-1">Qty {item.quantity} · {formatINR(item.price)} each</p>
                  </div>
                  <p className="font-medium text-[#1a1a18]">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-[#e6e1d9] p-6">
              <h2 className="font-display text-[1.4rem] text-[#1a1a18] mb-5">Summary</h2>
              <div className="space-y-3 text-[0.92rem]">
                <div className="flex justify-between"><span className="text-[#6f6c66]">Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-[#6f6c66]">Shipping</span><span>{order.shipping === 0 ? <span className="text-[#2f7a57]">Free</span> : formatINR(order.shipping)}</span></div>
                <div className="flex justify-between"><span className="text-[#6f6c66]">Payment</span><span className="uppercase">{order.paymentMethod}</span></div>
                <div className="flex justify-between font-semibold text-base border-t border-[#e6e1d9] pt-4"><span>Total</span><span>{formatINR(order.total)}</span></div>
              </div>
            </div>
            <div className="bg-white border border-[#e6e1d9] p-6">
              <h2 className="font-display text-[1.4rem] text-[#1a1a18] mb-4">Delivery to</h2>
              <div className="text-[0.9rem] text-[#5f5c57] leading-7">
                <p className="font-medium text-[#1a1a18]">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.line1}</p>
                {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
              </div>
            </div>
            <Link href="/products" className="btn btn-outline w-full">Continue shopping</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
