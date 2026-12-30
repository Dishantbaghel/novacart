import { Suspense } from "react";
import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <main className="flex-1 bg-[#f3eee7]">
      <div className="container-shell py-12 md:py-20 flex justify-center">
        <div className="w-full max-w-[480px]">
          <div className="mb-8">
            <p className="eyebrow"><span>Join NovaCart</span></p>
            <h1 className="font-display text-[2.8rem] leading-[1.05] tracking-[-0.02em] text-[#1a1a18]">Create account</h1>
            <p className="mt-3 text-[#66635d]">Shop smarter with order tracking and a saved cart experience.</p>
          </div>
          <div className="bg-white border border-[#e6e1d9] p-7 md:p-8">
            <Suspense fallback={<div className="text-[#7a7772]">Loading...</div>}>
              <RegisterForm />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
