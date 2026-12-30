"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cartCount, CART_KEY, readCart } from "@/lib/cart";

type User = { id: string; name: string; email: string; role: "customer" | "admin" } | null;

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (active) setUser(d.data?.user ?? null); })
      .catch(() => {});
    return () => { active = false; };
  }, [pathname]);

  useEffect(() => {
    const sync = () => setCount(cartCount(readCart()));
    sync();
    window.addEventListener("cart:updated", sync);
    const onStorage = (e: StorageEvent) => { if (e.key === CART_KEY) sync(); };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("cart:updated", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    if (open) setOpen(false);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    setUser(null);
    router.refresh();
    router.push("/");
  }

  const nav = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop" },
    { href: "/orders", label: "Orders" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-[#faf8f4]/95 backdrop-blur transition-shadow ${
        scrolled ? "shadow-[0_1px_0_rgba(0,0,0,0.06)]" : ""
      }`}
    >
      <div className="container-shell flex items-center justify-between gap-4 py-4 md:py-5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#c45d2c] mt-0.5" />
          <span className="font-display text-[1.6rem] leading-none tracking-tight text-[#1a1a18]">
            NovaCart
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-[0.9rem] text-[#5a5854]">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`hover:text-[#1a1a18] transition-colors ${
                pathname === n.href ? "text-[#1a1a18]" : ""
              }`}
            >
              {n.label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className={`hover:text-[#1a1a18] transition-colors ${
                pathname.startsWith("/admin") ? "text-[#1a1a18]" : ""
              }`}
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 text-[0.9rem] text-[#3f3d3a] hover:text-[#1a1a18]"
            aria-label="Cart"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 8V6a6 6 0 1 1 12 0v2" />
              <path d="M3 8h18l-1 13H4L3 8Z" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#c45d2c] text-white text-[10px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-4">
              <Link href="/account" className="text-[0.9rem] text-[#5a5854] hover:text-[#1a1a18]">
                Hi, {user.name.split(" ")[0]}
              </Link>
              <button onClick={logout} className="text-[0.85rem] text-[#7a7772] hover:text-[#1a1a18] underline underline-offset-4">
                Sign out
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-4">
              <Link href="/login" className="text-[0.9rem] text-[#5a5854] hover:text-[#1a1a18]">Sign in</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Create account</Link>
            </div>
          )}

          <button
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -mr-2 text-[#1a1a18]"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#e6e1d9] bg-[#faf8f4]">
          <div className="container-shell py-4 flex flex-col gap-3 text-[0.95rem]">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="py-1.5 text-[#3f3d3a]">{n.label}</Link>
            ))}
            {user?.role === "admin" && <Link href="/admin" className="py-1.5 text-[#3f3d3a]">Admin</Link>}
            <div className="border-t border-[#e6e1d9] pt-3 mt-1 flex flex-col gap-3">
              {user ? (
                <>
                  <Link href="/account" className="py-1.5 text-[#3f3d3a]">My account</Link>
                  <button onClick={logout} className="text-left py-1.5 text-[#7a7772]">Sign out</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="py-1.5 text-[#3f3d3a]">Sign in</Link>
                  <Link href="/register" className="btn btn-primary btn-sm w-fit">Create account</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
