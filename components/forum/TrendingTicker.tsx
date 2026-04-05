"use client";

import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

const trendingTopics = [
  "New Cisco CCNA 2026 Updates",
  "Python 3.13 Released",
  "AWS re:Invent Highlights",
  "Kubernetes Security Best Practices",
  "AI-Powered DevOps Tools",
];

export default function TrendingTicker() {
  return (
    <div className="w-full bg-transparent overflow-hidden select-none relative">
      <div className="container mx-auto px-4 flex items-center relative">
        {/* Trending Title - Fixed Left */}
        <div className="flex items-center gap-3 pr-8 border-r border-white/10 mr-8 z-20 bg-transparent group cursor-default h-full py-4">
          <div className="relative">
            <TrendingUp className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
            <div className="absolute inset-0 blur-md bg-cyan-400/30 rounded-full" />
          </div>
          <span className="text-[12px] font-bold tracking-[0.25em] text-cyan-400 group-hover:text-cyan-300 transition-colors uppercase">
            Trending
          </span>
        </div>

        {/* Ticker Content with Edge Fading Mask */}
        <div 
          className="flex-1 overflow-hidden relative"
          style={{ 
            maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' 
          }}
        >
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: "-50%" }}
            transition={{
              duration: 35,
              repeat: Infinity,
              ease: "linear",
            }}
            className="flex gap-14 w-max items-center"
          >
            {[...trendingTopics, ...trendingTopics].map((topic, index) => (
              <div
                key={index}
                className="flex items-center gap-14 flex-shrink-0"
              >
                <span className="text-sm font-semibold text-slate-200 hover:text-cyan-100 transition-colors cursor-pointer whitespace-nowrap tracking-wide">
                  {topic}
                </span>
                <span className="text-slate-800 font-extralight select-none text-sm">|</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>




  );
}
