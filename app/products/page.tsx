import { Suspense } from "react";
import { getProducts, getCategories } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import Link from "next/link";

export const metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>The collection</span></p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            Shop NovaCart
          </h1>
          <p className="mt-3 text-[#66635d] max-w-xl leading-7">
            Thoughtful products for everyday life — from tech that works hard to essentials that feel good.
          </p>
        </div>
      </div>
      <div className="container-shell section-pad">
        <Suspense fallback={<div className="text-[#7a7772]">Loading products...</div>}>
          <ProductsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const category = sp.category;
  const q = sp.q;
  const [products, categories] = await Promise.all([
    getProducts({ category, q }).catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-10">
      <aside>
        <div className="lg:sticky lg:top-28 space-y-8">
          <div>
            <form action="/products" className="flex gap-2">
              {category && <input type="hidden" name="category" value={category} />}
              <input
                name="q"
                defaultValue={q || ""}
                placeholder="Search products..."
                className="input"
                aria-label="Search products"
              />
              <button type="submit" className="btn btn-primary btn-sm shrink-0">Go</button>
            </form>
          </div>
          <div>
            <h2 className="text-[0.72rem] font-bold tracking-[0.16em] uppercase text-[#6b6860] mb-4">Categories</h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/products"
                  className={`block py-1.5 text-[0.92rem] transition-colors ${
                    !category ? "text-[#c45d2c] font-semibold" : "text-[#4a4845] hover:text-[#1a1a18]"
                  }`}
                >
                  All products
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c._id}>
                  <Link
                    href={`/products?category=${c.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                    className={`block py-1.5 text-[0.92rem] transition-colors ${
                      category === c.slug ? "text-[#c45d2c] font-semibold" : "text-[#4a4845] hover:text-[#1a1a18]"
                    }`}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {(category || q) && (
            <Link href="/products" className="text-[0.82rem] text-[#7a7772] underline underline-offset-4 hover:text-[#1a1a18]">
              Clear filters
            </Link>
          )}
        </div>
      </aside>

      <div>
        <div className="flex items-center justify-between gap-4 mb-6 pb-5 border-b border-[#e6e1d9]">
          <p className="text-[0.88rem] text-[#6f6c66]">
            {products.length} {products.length === 1 ? "product" : "products"}
            {category ? ` in “${category.replace(/-/g, " ")}”` : ""}
            {q ? ` for “${q}”` : ""}
          </p>
        </div>
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#e6e1d9] p-10 text-center">
            <p className="font-display text-2xl text-[#1a1a18] mb-2">No products found.</p>
            <p className="text-[#6f6c66] mb-5">
              {category || q
                ? "Try a different search or clear your filters."
                : "Products will appear here once added. If you're the admin, seed the store or add products from the dashboard."}
            </p>
            {category || q ? (
              <Link href="/products" className="btn btn-outline">Clear filters</Link>
            ) : (
              <Link href="/api/seed" className="btn btn-primary">Seed demo products</Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
