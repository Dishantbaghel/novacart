import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/data";
import { formatINR } from "@/lib/utils";

export const metadata = { title: "My orders" };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await getOrdersForUser(user.id).catch(() => []);

  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>Account</span></p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            My orders
          </h1>
          <p className="mt-3 text-[#66635d]">Track and review your NovaCart orders.</p>
        </div>
      </div>
      <div className="container-shell section-pad">
        {orders.length === 0 ? (
          <div className="bg-white border border-[#e6e1d9] p-10 text-center max-w-2xl mx-auto">
            <p className="font-display text-3xl text-[#1a1a18] mb-3">No orders yet.</p>
            <p className="text-[#6f6c66] mb-7">When you place an order, it will show up here.</p>
            <Link href="/products" className="btn btn-primary">Start shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <Link key={o._id} href={`/orders/${o._id}`} className="block bg-white border border-[#e6e1d9] p-5 md:p-6 hover:border-[#d2cbc0] transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-semibold text-[#1a1a18]">Order #{o._id.slice(-8).toUpperCase()}</p>
                      <span className={`status status-${o.status}`}>{o.status}</span>
                    </div>
                    <p className="text-[0.84rem] text-[#7a7772]">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                      {" · "}{o.items.length} {o.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-[#1a1a18]">{formatINR(o.total)}</p>
                    <span className="text-[0.84rem] text-[#c45d2c] underline underline-offset-4">View</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
