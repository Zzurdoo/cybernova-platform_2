"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import IPv4Calculator from "@/components/tools/IPv4Calculator";
import IPv6Calculator from "@/components/tools/IPv6Calculator";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function CalculatorContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "ipv6" ? "ipv6" : "ipv4";
  const [activeTab, setActiveTab] = useState<"ipv4" | "ipv6">(initialTab);

  // Update tab if URL changes (optional, but good for back button)
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "ipv6") setActiveTab("ipv6");
    else if (tab === "ipv4") setActiveTab("ipv4");
  }, [searchParams]);

  return (
    <div className="container mx-auto px-4 md:px-6 relative z-10">
      <div className="text-center mb-12">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-white mb-4"
        >
          {t.tools.title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-400 text-lg max-w-2xl mx-auto"
        >
          Professional grade network calculation tools for engineers and
          students.
        </motion.p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center mb-12">
        <div className="bg-slate-900/50 p-1 rounded-xl border border-slate-800 flex gap-1">
          <button
            onClick={() => {
              setActiveTab("ipv4");
              window.history.pushState(null, "", "?tab=ipv4");
            }}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${
              activeTab === "ipv4"
                ? "bg-primary text-[#0B0F1A] shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            IPv4 Calculator
          </button>
          <button
            onClick={() => {
              setActiveTab("ipv6");
              window.history.pushState(null, "", "?tab=ipv6");
            }}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${
              activeTab === "ipv6"
                ? "bg-primary text-[#0B0F1A] shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            IPv6 Calculator
          </button>
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl mx-auto"
      >
        {activeTab === "ipv4" ? <IPv4Calculator /> : <IPv6Calculator />}
      </motion.div>
    </div>
  );
}

export default function IPCalculatorPage() {
  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-32 pb-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px]" />
      </div>

      <Suspense
        fallback={
          <div className="text-center text-white pt-20">Loading...</div>
        }
      >
        <CalculatorContent />
      </Suspense>
    </main>
  );
}
