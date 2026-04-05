"use client";

import Image from "next/image";
import Link from "next/link";
import { User, Settings } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface DashboardHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
    createdAt?: Date;
  };
}

export default function DashboardHeader({ user }: DashboardHeaderProps) {
  const { t } = useLanguage();

  // Format member since date
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "January 2024";

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/50 p-6 rounded-2xl border border-white/5">
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.3)] bg-slate-800 flex items-center justify-center">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name || "User"}
              fill
              className="object-cover"
            />
          ) : (
            <User className="w-8 h-8 text-[#06B6D4]" />
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {user.name || "Student"}
          </h1>
          <p className="text-slate-400 text-sm mb-1">{user.email}</p>
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#06B6D4]/10 text-[#06B6D4] border border-[#06B6D4]/20 uppercase tracking-wider">
              Pro Learner
            </span>
            <span className="text-xs text-slate-500">
              Member since {memberSince}
            </span>
          </div>
        </div>
      </div>

      <Link
        href="/settings"
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors border border-white/10 self-start md:self-auto"
      >
        <Settings className="w-4 h-4" />
        {t.dashboard.editProfile}
      </Link>
    </div>
  );
}
