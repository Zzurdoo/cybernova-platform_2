"use client";

import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

export default function ComingSoonPage({
  title = "Coming Soon",
}: {
  title?: string;
}) {
  return (
    <main className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]" />
      </div>

      <div className="text-center relative z-10 max-w-lg mx-auto">
        <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-700 shadow-xl">
          <Construction className="w-12 h-12 text-primary animate-pulse" />
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          {title}
        </h1>

        <p className="text-slate-400 text-lg mb-8 leading-relaxed">
          We're working hard to bring you this page. Stay tuned for updates!
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-primary text-[#0B0F1A] font-bold hover:bg-cyan-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
        >
          <ArrowLeft className="w-5 h-5" />
          Return Home
        </Link>
      </div>
    </main>
  );
}
