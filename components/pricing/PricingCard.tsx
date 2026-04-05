"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";

interface PricingCardProps {
  title: string;
  price: string;
  description: string;
  features: string[];
  isPro?: boolean;
}

export default function PricingCard({
  title,
  price,
  description,
  features,
  isPro = false,
}: PricingCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative p-8 rounded-2xl border ${
        isPro
          ? "bg-[#161E2E]/50 border-primary/50"
          : "bg-[#161E2E]/30 border-slate-800"
      } backdrop-blur-md overflow-hidden`}
    >
      {/* Neon Glow Effect for Pro */}
      {isPro && (
        <motion.div
          animate={{
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1 : 0.8,
          }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 bg-gradient-to-br from-primary/20 via-blue-500/10 to-transparent blur-2xl"
        />
      )}

      {/* Content */}
      <div className="relative z-10">
        {isPro && (
          <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold text-black bg-primary rounded-full">
            MOST POPULAR
          </div>
        )}

        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-slate-400 mb-6">{description}</p>

        <div className="mb-8">
          <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            {price}
          </span>
          {price !== "Free" && (
            <span className="text-slate-400 ml-2">/month</span>
          )}
        </div>

        {/* Features List */}
        <motion.ul className="space-y-4 mb-8">
          {features.map((feature, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{
                opacity: isHovered || !isPro ? 1 : 0.7,
                x: isHovered || !isPro ? 0 : -20,
              }}
              transition={{
                delay: isHovered ? index * 0.05 : 0,
                type: "spring",
                stiffness: 300,
              }}
              className="flex items-center gap-3 text-slate-300"
            >
              <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Check className="w-3 h-3 text-primary" />
              </div>
              <span>{feature}</span>
            </motion.li>
          ))}
        </motion.ul>

        {/* CTA Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`w-full py-3 rounded-lg font-semibold transition-all ${
            isPro
              ? "bg-primary text-black shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
              : "bg-slate-800 text-white hover:bg-slate-700"
          }`}
        >
          {isPro ? "Get Pro Access" : "Start Free"}
        </motion.button>
      </div>
    </motion.div>
  );
}
