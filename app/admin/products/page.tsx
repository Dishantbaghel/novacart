import { getAllProductsAdmin, getCategories } from "@/lib/data";
import { AdminProductsClient } from "./AdminProductsClient";

export const metadata = { title: "Admin Products" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getAllProductsAdmin().catch(() => []),
    getCategories().catch(() => []),
  ]);
  return <AdminProductsClient initialProducts={products} categories={categories} />;
}
