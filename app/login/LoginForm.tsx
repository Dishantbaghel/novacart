"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { safeNextPath } from "@/lib/authConfig";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.errors?.join(" ") || data.message || "Unable to sign in.");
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
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com" />
      </div>
      <div className="field">
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Your password" />
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
        {loading ? "Signing in..." : "Sign in"}
      </button>
      <p className="mt-6 text-[0.88rem] text-[#6f6c66] text-center">
        New to NovaCart?{" "}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-[#c45d2c] font-medium underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}
