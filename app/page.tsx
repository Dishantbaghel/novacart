import Link from "next/link";
import Image from "next/image";
import { getProducts, getCategories } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featured, categories] = await Promise.all([
    getProducts({ featured: true, limit: 4 }).catch(() => []),
    getCategories().catch(() => []),
  ]);
  const products = featured.length > 0 ? featured : await getProducts({ limit: 4 }).catch(() => []);

  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section className="bg-[#f3eee7] border-b border-[#e6e1d9] overflow-hidden">
        <div className="container-shell grid md:grid-cols-2 gap-8 md:gap-6 items-end min-h-[560px] md:min-h-[640px] py-10 md:py-0">
          <div className="md:py-20 md:pr-10 self-center">
            <p className="eyebrow fade-up">
              <span>Everyday, better</span>
            </p>
            <h1 className="font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[0.95] tracking-[-0.03em] text-[#1a1a18] max-w-[580px] fade-up fade-up-d1">
              The things you love,{" "}
              <span className="text-[#c45d2c] italic">delivered</span> with care.
            </h1>
            <p className="mt-6 text-[1.05rem] leading-8 text-[#5f5c57] max-w-[460px] fade-up fade-up-d2">
              Discover thoughtfully chosen electronics, lifestyle essentials, and
              everyday picks — curated for modern India, priced with honesty.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4 fade-up fade-up-d3">
              <Link href="/products" className="btn btn-primary">
                Shop the collection
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/products?category=electronics" className="btn btn-outline">
                Explore electronics
              </Link>
            </div>
            <div className="mt-12 flex gap-10 text-[0.8rem] text-[#6f6c66] fade-up fade-up-d3">
              <div>
                <p className="font-display text-[1.6rem] text-[#1a1a18] leading-none mb-1">500+</p>
                <p>Curated products</p>
              </div>
              <div>
                <p className="font-display text-[1.6rem] text-[#1a1a18] leading-none mb-1">Pan-India</p>
                <p>Delivery coverage</p>
              </div>
              <div>
                <p className="font-display text-[1.6rem] text-[#1a1a18] leading-none mb-1">Secure</p>
                <p>Checkout always</p>
              </div>
            </div>
          </div>
          <div className="relative h-[420px] md:h-[640px] self-end">
            <div className="absolute inset-0 md:top-10">
              <Image
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1200&auto=format&fit=crop"
                alt="Warm modern living space with curated lifestyle products"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-6 md:bottom-10 md:-left-6 bg-white/95 backdrop-blur px-5 py-4 border border-[#e6e1d9] max-w-[260px]">
              <p className="text-[0.68rem] font-bold tracking-[0.14em] uppercase text-[#c45d2c] mb-1">The NovaCart promise</p>
              <p className="font-display text-[1.1rem] leading-snug text-[#1a1a18]">Quality you can feel. Prices you can trust.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b border-[#e6e1d9] bg-[#faf8f4]">
        <div className="container-shell py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-[0.82rem]">
          {[
            { title: "Free delivery", sub: "On orders above ₹999" },
            { title: "Secure payments", sub: "Your data, protected" },
            { title: "Easy returns", sub: "Simple & hassle-free" },
            { title: "Made for India", sub: "Local care, national reach" },
          ].map((item) => (
            <div key={item.title} className="flex gap-3 items-start">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#c45d2c] shrink-0" />
              <div>
                <p className="font-semibold text-[#1a1a18]">{item.title}</p>
                <p className="text-[#7a7772] mt-0.5">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section-pad">
        <div className="container-shell">
          <div className="flex items-end justify-between gap-6 mb-10">
            <div>
              <p className="eyebrow"><span>Shop by category</span></p>
              <h2 className="section-title">Find what fits your life.</h2>
            </div>
            <Link href="/products" className="hidden md:inline-flex text-[0.88rem] font-medium text-[#1a1a18] underline underline-offset-4 decoration-[#c9c4bc] hover:decoration-[#c45d2c]">
              View all products
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: "Electronics", slug: "electronics", desc: "Gadgets that keep up with you.", img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=900&auto=format&fit=crop" },
              { name: "Lifestyle", slug: "lifestyle", desc: "Everyday essentials, elevated.", img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=900&auto=format&fit=crop" },
              { name: "Home & Living", slug: "home-living", desc: "Make your space feel like yours.", img: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=900&auto=format&fit=crop" },
            ].map((c) => {
              const match = categories.find((cat) => cat.slug === c.slug);
              const href = `/products?category=${c.slug}`;
              return (
                <Link key={c.slug} href={href} className="group relative h-[340px] md:h-[420px] overflow-hidden bg-[#e8e3db] block">
                  <Image
                    src={c.img}
                    alt={c.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6 md:p-7">
                    <p className="text-white/75 text-[0.72rem] font-bold tracking-[0.16em] uppercase mb-2">
                      {match ? "Explore" : "Collection"}
                    </p>
                    <h3 className="font-display text-[2rem] text-white leading-none mb-2">{c.name}</h3>
                    <p className="text-white/80 text-[0.88rem]">{c.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="section-pad bg-[#f3eee7] border-y border-[#e6e1d9]">
        <div className="container-shell">
          <div className="flex items-end justify-between gap-6 mb-10">
            <div>
              <p className="eyebrow"><span>Featured picks</span></p>
              <h2 className="section-title">Loved by our customers.</h2>
            </div>
            <Link href="/products" className="hidden md:inline-flex btn btn-outline btn-sm">
              Shop all
            </Link>
          </div>
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#e6e1d9] p-10 text-center">
              <p className="font-display text-2xl text-[#1a1a18] mb-2">Your store is ready.</p>
              <p className="text-[#6f6c66] mb-6 max-w-md mx-auto">Add your MongoDB connection and seed some products, or create them from the admin dashboard.</p>
              <Link href="/admin" className="btn btn-primary">Go to admin</Link>
            </div>
          )}
          <div className="mt-8 md:hidden">
            <Link href="/products" className="btn btn-outline w-full">Shop all products</Link>
          </div>
        </div>
      </section>

      {/* Brand story */}
      <section className="section-pad">
        <div className="container-shell grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="relative h-[420px] md:h-[560px] bg-[#e8e3db]">
            <Image
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200&auto=format&fit=crop"
              alt="Carefully packed products ready for delivery"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="md:pl-4">
            <p className="eyebrow"><span>Why NovaCart</span></p>
            <h2 className="section-title mb-6">Commerce that feels personal.</h2>
            <p className="text-[#5f5c57] leading-8 text-[1.02rem] mb-6">
              NovaCart was built for the way India shops today — fast, mobile, and
              full of choice. We cut through the noise to bring you products that
              are genuinely worth owning, from brands and makers we trust.
            </p>
            <ul className="space-y-4 mb-8">
              {[
                "Curated selection, not endless clutter",
                "Transparent pricing in INR",
                "Secure checkout and order tracking",
                "Built for a smooth experience on any device",
              ].map((t) => (
                <li key={t} className="flex gap-3 items-start text-[0.95rem] text-[#3f3d3a]">
                  <span className="mt-2 w-4 h-px bg-[#c45d2c] shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Link href="/products" className="btn btn-primary">Start shopping</Link>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="bg-[#1a1a18] text-[#f5f2ed] py-16 md:py-20">
        <div className="container-shell grid md:grid-cols-2 gap-8 items-end">
          <div>
            <p className="text-[0.72rem] font-bold tracking-[0.18em] uppercase text-[#c97a56] mb-4">Join the community</p>
            <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.1] tracking-[-0.02em] max-w-[520px]">
              Good things come to those who subscribe.
            </h2>
          </div>
          <div>
            <p className="text-[#a8a49c] leading-7 mb-5 max-w-md">
              Be the first to know about new arrivals, thoughtful offers, and stories from NovaCart.
            </p>
            <form className="flex flex-col sm:flex-row gap-3" action="/products">
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                aria-label="Email address"
                className="flex-1 bg-transparent border border-[#4a4845] px-4 py-3.5 text-[0.92rem] text-[#f5f2ed] placeholder:text-[#7a7772] outline-none focus:border-[#c97a56] rounded-[2px]"
              />
              <button type="submit" className="btn bg-[#c45d2c] text-white hover:bg-[#d06a3a] border-none px-7">
                Subscribe
              </button>
            </form>
            <p className="text-[0.75rem] text-[#6f6c68] mt-3">No spam. Unsubscribe anytime.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
