"use client";

import { motion } from "framer-motion";
import { Users, MessageSquare } from "lucide-react";

interface TopicCardProps {
  title: string;
  category: string;
  icon: React.ReactNode;
  participants: number;
  replies: number;
  size?: "small" | "medium" | "large";
}

export default function TopicCard({
  title,
  category,
  icon,
  participants,
  replies,
  size = "medium",
}: TopicCardProps) {
  const sizeClasses = {
    small: "col-span-1 row-span-1",
    medium: "col-span-1 row-span-2 md:col-span-2 md:row-span-1",
    large: "col-span-1 row-span-2 md:col-span-2 md:row-span-2",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`${sizeClasses[size]} bg-[#161E2E]/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 cursor-pointer group hover:border-primary/50 transition-colors relative overflow-hidden`}
    >
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              {icon}
            </div>
            <span className="text-xs text-slate-400 uppercase tracking-wider">
              {category}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{participants}</span>
            {/* Live Pulse */}
            <motion.span
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-green-500"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4" />
            <span>{replies}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
