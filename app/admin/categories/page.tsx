import { getCategories } from "@/lib/data";
import { AdminCategoriesClient } from "./AdminCategoriesClient";

export const metadata = { title: "Admin Categories" };

export default async function AdminCategoriesPage() {
  const categories = await getCategories().catch(() => []);
  return <AdminCategoriesClient initialCategories={categories} />;
}
