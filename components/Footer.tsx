import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#1a1a18] text-[#d8d4cd] mt-auto">
      <div className="container-shell py-14 md:py-16 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#c45d2c]" />
            <span className="font-display text-[1.7rem] leading-none tracking-tight text-[#f5f2ed]">
              NovaCart
            </span>
          </div>
          <p className="text-[#a8a49c] leading-7 max-w-sm text-[0.95rem]">
            A modern digital commerce destination for India. Thoughtful products,
            honest pricing, and a shopping experience that feels effortless.
          </p>
        </div>
        <div className="md:col-span-2 md:col-start-7">
          <p className="text-[0.7rem] font-bold tracking-[0.16em] uppercase text-[#8a8680] mb-4">Shop</p>
          <ul className="space-y-3 text-[0.92rem]">
            <li><Link href="/products" className="hover:text-white transition-colors">All products</Link></li>
            <li><Link href="/products?category=electronics" className="hover:text-white transition-colors">Electronics</Link></li>
            <li><Link href="/products?category=lifestyle" className="hover:text-white transition-colors">Lifestyle</Link></li>
            <li><Link href="/cart" className="hover:text-white transition-colors">Cart</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="text-[0.7rem] font-bold tracking-[0.16em] uppercase text-[#8a8680] mb-4">Account</p>
          <ul className="space-y-3 text-[0.92rem]">
            <li><Link href="/login" className="hover:text-white transition-colors">Sign in</Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors">Create account</Link></li>
            <li><Link href="/orders" className="hover:text-white transition-colors">My orders</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="text-[0.7rem] font-bold tracking-[0.16em] uppercase text-[#8a8680] mb-4">Promise</p>
          <ul className="space-y-3 text-[0.92rem] text-[#a8a49c]">
            <li>Secure checkout</li>
            <li>Quality products</li>
            <li>Made for India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#333330]">
        <div className="container-shell py-5 flex flex-col sm:flex-row gap-2 justify-between text-[0.8rem] text-[#7f7c77]">
          <p>© {new Date().getFullYear()} NovaCart Digital India. All rights reserved.</p>
          <p>Prices in INR. Taxes included where applicable.</p>
        </div>
      </div>
    </footer>
  );
}
