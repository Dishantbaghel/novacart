import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/data";
import { formatINR } from "@/lib/utils";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  return { title: product?.name || "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();

  const related = (await getProducts({ category: product.category?.slug, limit: 4 }).catch(() => []))
    .filter((p) => p._id !== product._id)
    .slice(0, 4);

  return (
    <main className="flex-1">
      <div className="container-shell py-6 text-[0.82rem] text-[#7a7772] flex gap-2 items-center">
        <Link href="/" className="hover:text-[#1a1a18]">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#1a1a18]">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-[#1a1a18]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#1a1a18] truncate">{product.name}</span>
      </div>

      <section className="container-shell pb-14 md:pb-20 grid md:grid-cols-2 gap-10 md:gap-14 items-start">
        <div className="relative aspect-[4/5] bg-[#f3eee9] border border-[#e8e3db] overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="md:py-4">
          <p className="text-[0.72rem] font-bold tracking-[0.16em] uppercase text-[#c45d2c] mb-3">
            {product.category?.name || "NovaCart"}
          </p>
          <h1 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.1] tracking-[-0.02em] text-[#1a1a18] mb-4">
            {product.name}
          </h1>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-[1.5rem] font-semibold text-[#1a1a18]">{formatINR(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-[1rem] text-[#9a9690] line-through">{formatINR(product.compareAtPrice)}</span>
                <span className="badge">Save {formatINR(product.compareAtPrice - product.price)}</span>
              </>
            )}
          </div>
          <p className="text-[#5f5c57] leading-8 text-[1rem] mb-8 max-w-[540px]">
            {product.description}
          </p>

          <div className="flex items-center gap-3 mb-6 text-[0.88rem]">
            {product.stock > 0 ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#2f7a57]" />
                <span className="text-[#3f6a56]">
                  {product.stock > 10 ? "In stock" : `Only ${product.stock} left in stock`}
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#c0392b]" />
                <span className="text-[#a13228]">Out of stock</span>
              </>
            )}
          </div>

          <div className="max-w-sm">
            <AddToCartButton
              product={{
                productId: product._id,
                name: product.name,
                slug: product.slug,
                image: product.image,
                price: product.price,
                quantity: 1,
                stock: product.stock,
              }}
              className="btn btn-primary w-full py-4"
            />
          </div>

          <div className="mt-10 pt-8 border-t border-[#e6e1d9] space-y-4 text-[0.88rem]">
            {[
              ["Delivery", "Free delivery on orders above ₹999. Standard delivery across India."],
              ["Returns", "Easy returns within 7 days of delivery."],
              ["Payment", "Cash on delivery and secure demo checkout available."],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[100px_1fr] gap-4">
                <p className="font-semibold text-[#1a1a18]">{k}</p>
                <p className="text-[#6f6c66] leading-7">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-pad bg-[#f3eee7] border-t border-[#e6e1d9]">
          <div className="container-shell">
            <p className="eyebrow"><span>You may also like</span></p>
            <h2 className="section-title mb-8">More from this collection.</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
