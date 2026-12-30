import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex-1 bg-[#f3eee7]">
      <div className="container-shell py-12 md:py-20 flex justify-center">
        <div className="w-full max-w-[480px]">
          <div className="mb-8">
            <p className="eyebrow"><span>Welcome back</span></p>
            <h1 className="font-display text-[2.8rem] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">Sign in</h1>
            <p className="mt-3 text-[#66635d]">Access your orders, cart, and account.</p>
          </div>
          <div className="bg-white border border-[#e6e1d9] p-7 md:p-8">
            <Suspense fallback={<div className="text-[#7a7772]">Loading...</div>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
