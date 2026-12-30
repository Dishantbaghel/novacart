import Link from "next/link";
import { getAdminStats } from "@/lib/data";
import { formatINR } from "@/lib/utils";

export const metadata = { title: "Admin" };

type RecentOrder = {
  _id: string;
  total: number;
  status: string;
  createdAt: string;
  customer: { name: string; email: string } | null;
  itemCount: number;
};

export default async function AdminPage() {
  const stats = await getAdminStats().catch(() => ({
    productCount: 0,
    orderCount: 0,
    userCount: 0,
    revenue: 0,
    recentOrders: [] as RecentOrder[],
  }));

  const cards = [
    { label: "Revenue", value: formatINR(stats.revenue), note: "Total order value" },
    { label: "Orders", value: String(stats.orderCount), note: "All time" },
    { label: "Products", value: String(stats.productCount), note: "In catalog" },
    { label: "Customers", value: String(stats.userCount), note: "Registered users" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-[#e6e1d9] p-6">
            <p className="text-[0.7rem] font-bold tracking-[0.14em] uppercase text-[#8a8680] mb-3">{c.label}</p>
            <p className="font-display text-[2rem] leading-none text-[#1a1a18] mb-2">{c.value}</p>
            <p className="text-[0.8rem] text-[#8a8680]">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#e6e1d9]">
        <div className="p-5 md:p-6 border-b border-[#e6e1d9] flex items-center justify-between gap-4">
          <h2 className="font-display text-[1.5rem] text-[#1a1a18]">Recent orders</h2>
          <Link href="/admin/orders" className="text-[0.84rem] text-[#c45d2c] underline underline-offset-4">View all</Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <div className="p-8 text-[#6f6c66]">No orders yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o: RecentOrder) => (
                  <tr key={o._id}>
                    <td className="font-medium text-[#1a1a18]">#{o._id.slice(-8).toUpperCase()}</td>
                    <td className="text-[#5f5c57]">{o.customer?.name || "—"}</td>
                    <td className="text-[#5f5c57]">{o.itemCount}</td>
                    <td className="text-[#1a1a18]">{formatINR(o.total)}</td>
                    <td><span className={`status status-${o.status}`}>{o.status}</span></td>
                    <td className="text-[#7a7772]">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-[#f7f4ef] border border-[#e6e1d9] p-6">
          <h3 className="font-display text-[1.4rem] text-[#1a1a18] mb-2">Manage products</h3>
          <p className="text-[#6f6c66] text-[0.9rem] leading-7 mb-5">Add, edit, and organize your catalog.</p>
          <Link href="/admin/products" className="btn btn-primary btn-sm">Go to products</Link>
        </div>
        <div className="bg-[#f7f4ef] border border-[#e6e1d9] p-6">
          <h3 className="font-display text-[1.4rem] text-[#1a1a18] mb-2">Seed demo data</h3>
          <p className="text-[#6f6c66] text-[0.9rem] leading-7 mb-5">Populate the store with sample categories and products.</p>
          <Link href="/api/seed" className="btn btn-outline btn-sm">Run seed</Link>
        </div>
      </div>
    </div>
  );
}
