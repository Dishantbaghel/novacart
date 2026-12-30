import { requireUser } from "@/lib/auth";
import Link from "next/link";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <main className="flex-1">
      <div className="bg-[#f3eee7] border-b border-[#e6e1d9]">
        <div className="container-shell py-10 md:py-14">
          <p className="eyebrow"><span>Account</span></p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">
            Hello, {user.name.split(" ")[0]}.
          </h1>
          <p className="mt-3 text-[#66635d]">Manage your account and orders.</p>
        </div>
      </div>
      <div className="container-shell section-pad grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-[#e6e1d9] p-6">
          <p className="text-[0.7rem] font-bold tracking-[0.14em] uppercase text-[#8a8680] mb-3">Profile</p>
          <p className="font-display text-[1.5rem] text-[#1a1a18] mb-1">{user.name}</p>
          <p className="text-[#6f6c66] text-[0.92rem]">{user.email}</p>
          <p className="mt-4 inline-flex badge">{user.role}</p>
        </div>
        <Link href="/orders" className="bg-white border border-[#e6e1d9] p-6 hover:border-[#d2cbc0] transition-colors block">
          <p className="text-[0.7rem] font-bold tracking-[0.14em] uppercase text-[#8a8680] mb-3">Orders</p>
          <p className="font-display text-[1.5rem] text-[#1a1a18] mb-2">Your orders</p>
          <p className="text-[#6f6c66] text-[0.92rem] leading-7">Track your purchases and view order details.</p>
          <span className="mt-5 inline-block text-[0.84rem] text-[#c45d2c] underline underline-offset-4">View orders</span>
        </Link>
        <Link href="/products" className="bg-white border border-[#e6e1d9] p-6 hover:border-[#d2cbc0] transition-colors block">
          <p className="text-[0.7rem] font-bold tracking-[0.14em] uppercase text-[#8a8680] mb-3">Shop</p>
          <p className="font-display text-[1.5rem] text-[#1a1a18] mb-2">Keep exploring</p>
          <p className="text-[#6f6c66] text-[0.92rem] leading-7">Discover new arrivals and everyday favorites.</p>
          <span className="mt-5 inline-block text-[0.84rem] text-[#c45d2c] underline underline-offset-4">Browse products</span>
        </Link>
      </div>
    </main>
  );
}
