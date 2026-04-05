"use client";

import React from "react";
import { ArrowLeft, Menu } from "lucide-react";
import Link from "next/link";

interface TopBarProps {
  courseTitle: string;
  moduleTitle: string;
  pathSlug: string;
}

export default function CoursePlayerTopBar({
  courseTitle,
  moduleTitle,
  pathSlug,
}: TopBarProps) {
  return (
    <header className="h-14 bg-[#020617]/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger (Placeholder) */}
        <button className="lg:hidden p-2 hover:bg-slate-800 rounded-md text-slate-400">
            <Menu className="w-5 h-5" />
        </button>
        
        <Link 
            href={`/learn/${pathSlug}`}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Course</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-blue-500 uppercase tracking-tighter bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
            {moduleTitle}
        </span>
        <div className="h-4 w-px bg-slate-800 mx-1" />
        <span className="text-sm font-medium text-slate-500 truncate max-w-[200px]">
            {courseTitle}
        </span>
      </div>
    </header>
  );
}
