"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-4">
          404
        </h1>
        <h2 className="text-3xl font-bold text-white mb-6">Page Not Found</h2>
        <p className="text-slate-400 max-w-md mx-auto mb-10 text-lg">
          The page you are looking for doesn&apos;t exist or has been moved to
          another dimension.
        </p>
        <Link
          href="/"
          className="px-8 py-3 bg-primary text-[#0B0F1A] font-bold rounded-full hover:bg-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all"
        >
          Return Home
        </Link>
      </motion.div>
    </div>
  );
}
