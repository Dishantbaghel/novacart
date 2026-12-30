"use client";

import { useState } from "react";
import { formatINR } from "@/lib/utils";

type Order = {
  _id: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  customer: { name: string; email: string } | null;
  itemCount: number;
};

const statuses = ["placed", "paid", "processing", "shipped", "delivered", "cancelled"];

export function AdminOrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [saving, setSaving] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setSaving(id);
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok) {
      setOrders((os) => os.map((o) => (o._id === id ? { ...o, status } : o)));
    } else {
      alert(data.errors?.join(" ") || data.message || "Could not update order status.");
    }
    setSaving(null);
  }

  return (
    <div className="bg-white border border-[#e6e1d9]">
      <div className="p-5 md:p-6 border-b border-[#e6e1d9]">
        <h2 className="font-display text-[1.6rem] text-[#1a1a18]">Orders ({orders.length})</h2>
      </div>
      {orders.length === 0 ? (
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
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="font-medium text-[#1a1a18]">#{o._id.slice(-8).toUpperCase()}</td>
                  <td>
                    <p className="text-[#1a1a18]">{o.customer?.name || "—"}</p>
                    <p className="text-[0.75rem] text-[#8a8680]">{o.customer?.email || ""}</p>
                  </td>
                  <td className="text-[#5f5c57]">{o.itemCount}</td>
                  <td className="text-[#1a1a18]">{formatINR(o.total)}</td>
                  <td className="text-[#5f5c57] uppercase text-[0.78rem]">{o.paymentMethod}</td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o._id, e.target.value)}
                      disabled={saving === o._id}
                      className="border border-[#d9d4cc] bg-white px-2 py-1.5 text-[0.8rem] rounded-[2px] text-[#1a1a18]"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="text-[#7a7772]">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
