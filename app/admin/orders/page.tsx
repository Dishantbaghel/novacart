import { getAllOrders } from "@/lib/data";
import { AdminOrdersClient } from "./AdminOrdersClient";

export const metadata = { title: "Admin Orders" };

export default async function AdminOrdersPage() {
  const orders = await getAllOrders().catch(() => []);
  return <AdminOrdersClient initialOrders={orders} />;
}
