import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/categories", label: "Categories" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <main className="flex-1">
      <div className="bg-[#1a1a18] text-[#f5f2ed]">
        <div className="container-shell py-8 md:py-10">
          <p className="text-[0.68rem] font-bold tracking-[0.18em] uppercase text-[#c97a56] mb-3">NovaCart Admin</p>
          <h1 className="font-display text-[2rem] md:text-[2.6rem] leading-none tracking-[-0.02em]">Dashboard</h1>
          <nav className="mt-6 flex flex-wrap gap-2">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="px-4 py-2 text-[0.82rem] font-medium border border-[#3a3a37] text-[#d8d4cd] hover:border-[#7a7772] hover:text-white transition-colors rounded-[2px]"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container-shell py-8 md:py-10">{children}</div>
    </main>
  );
}
