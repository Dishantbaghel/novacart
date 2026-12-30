import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/utils";
import type { ProductCard as ProductCardType } from "@/lib/data";

export function ProductCard({ product }: { product: ProductCardType }) {
  const outOfStock = product.stock <= 0;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col bg-white border border-[#e8e3db] hover:border-[#d2cbc0] transition-colors"
    >
      <div className="relative aspect-[4/5] bg-[#f3efe9] overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.featured && (
          <span className="absolute top-3 left-3 badge">Featured</span>
        )}
        {outOfStock && (
          <span className="absolute top-3 right-3 bg-[#1a1a18] text-white text-[0.65rem] font-bold tracking-[0.08em] uppercase px-2.5 py-1.5">
            Sold out
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <p className="text-[0.68rem] font-bold tracking-[0.14em] uppercase text-[#8a8680]">
          {product.category?.name || "Collection"}
        </p>
        <h3 className="font-display text-[1.2rem] leading-snug text-[#1a1a18] group-hover:text-[#c45d2c] transition-colors">
          {product.name}
        </h3>
        <p className="text-[0.84rem] text-[#6f6c66] line-clamp-2 leading-relaxed mt-0.5">
          {product.description}
        </p>
        <div className="mt-auto pt-3 flex items-center gap-2">
          <span className="text-[0.98rem] font-semibold text-[#1a1a18]">{formatINR(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-[0.82rem] text-[#9a9690] line-through">{formatINR(product.compareAtPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
