"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import PricingCard from "@/components/pricing/PricingCard";

export default function PricingPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-32 pb-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            {t.pricing.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto"
          >
            {t.pricing.subtitle}
          </motion.p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {t.pricing.tiers.map((tier, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.2 }}
            >
              <PricingCard
                title={tier.name}
                price={tier.price === "0" ? "Free" : `$${tier.price}`}
                description={tier.description}
                features={tier.features}
                isPro={index === 1} // Assuming middle tier is Pro/Popular
              />
            </motion.div>
          ))}
        </div>

        {/* FAQ or Additional Info could go here */}
      </div>
    </main>
  );
}
