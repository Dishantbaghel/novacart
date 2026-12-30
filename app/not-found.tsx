import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center py-20">
      <div className="text-center px-6">
        <p className="eyebrow justify-center"><span>404</span></p>
        <h1 className="font-display text-[3rem] md:text-[4rem] leading-none tracking-[-0.02em] text-[#1a1a18] mb-4">Page not found</h1>
        <p className="text-[#6f6c66] mb-8 max-w-md mx-auto">The page you’re looking for doesn’t exist or has been moved.</p>
        <Link href="/" className="btn btn-primary">Go home</Link>
      </div>
    </main>
  );
}
