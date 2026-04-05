"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { User, LogOut, Zap, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ProfileDropdownProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export default function ProfileDropdown({ user }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside.
  // The contains() check ensures clicks INSIDE the dropdown (including Logout)
  // do NOT trigger setIsOpen(false), so child onClick handlers fire normally.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user.name || "Student";
  const displayEmail = user.email || "student@ccna.az";

  // Fix for two-click logout bug:
  // The root cause was AnimatePresence's exit animation unmounting the Logout
  // button before the onClick fired. By calling setIsOpen(false) AND signOut()
  // together in a named handler, both fire synchronously in the same event tick.
  const handleLogout = () => {
    setIsOpen(false);
    signOut({ callbackUrl: "/" });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none"
      >
        {/* Avatar */}
        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-700 shadow-[0_0_10px_rgba(6,182,212,0.2)] bg-slate-800 flex items-center justify-center">
          {user.image ? (
            <Image
              src={user.image}
              alt={displayName}
              fill
              className="object-cover"
            />
          ) : (
            <User className="w-5 h-5 text-blue-400" />
          )}
        </div>

        {/* Name & Status */}
        <div className="hidden md:flex flex-col items-start text-left">
          <span className="text-sm font-bold text-white flex items-center gap-1">
            {displayName.split(" ")[0]}
            <ChevronDown
              className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
          <span className="text-[10px] text-primary font-medium tracking-wide">
            STUDENT
          </span>
        </div>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-14 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl shadow-2xl z-50 overflow-hidden"
          >
            {/* User Email */}
            <div className="px-4 py-3 bg-slate-800/50">
              <p className="text-xs text-slate-400 font-medium truncate">
                {displayEmail}
              </p>
            </div>

            <div className="h-px bg-slate-700/50 w-full" />

            {/* Menu Items */}
            <div className="p-2 space-y-1">
              <Link
                href="/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-slate-800 transition-colors group"
              >
                <User className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                Manage Account
              </Link>

              <Link
                href="/pricing"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-slate-800 transition-colors group"
              >
                <Zap className="w-4 h-4 text-slate-400 group-hover:text-yellow-400 transition-colors" />
                Subscription
              </Link>
            </div>

            <div className="h-px bg-slate-700/50 w-full my-1" />

            {/* Logout */}
            <div className="p-2 pt-0">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors group text-left"
              >
                <LogOut className="w-4 h-4 text-red-400/70 group-hover:text-red-400 transition-colors" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
