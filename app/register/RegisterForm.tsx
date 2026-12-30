"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { safeNextPath } from "@/lib/authConfig";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.errors?.join(" ") || data.message || "Unable to create account.");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {error && <div className="notice notice-error">{error}</div>}
      <div className="field">
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" placeholder="Your name" />
      </div>
      <div className="field">
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
      </div>
      <div className="field">
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
        <p className="mt-2 text-[0.76rem] text-[#8a8680]">Use at least 8 characters with a letter and a number.</p>
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
        {loading ? "Creating account..." : "Create account"}
      </button>
      <p className="mt-6 text-[0.88rem] text-[#6f6c66] text-center">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-[#c45d2c] font-medium underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
