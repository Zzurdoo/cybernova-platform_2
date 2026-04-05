"use client";

import React, { useState } from "react";
import { 
  ChevronDown, 
  Search, 
  Play, 
  FileText, 
  BookOpen, 
  CheckCircle2, 
  Circle,
  Trophy,
  Award,
  ClipboardCheck
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Lesson {
  id: string;
  title: string;
  type: string;
  order: number;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  quiz?: any;
}

interface SidebarProps {
  curriculum: any[];
  currentLessonId: string;
  currentModuleId: string;
  pathSlug: string;
  courseTitle: string;
}

export default function CoursePlayerSidebar({
  curriculum = [],
  currentLessonId,
  currentModuleId,
  pathSlug,
  courseTitle,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    [currentModuleId]: true,
  });

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  // Filter both modules and search within the curriculum
  const filteredCurriculum = curriculum.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (item.type === "MODULE") {
        const hasMatchingLessons = (item.lessons || []).some((l: any) => 
            l.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
        return matchesSearch || hasMatchingLessons;
    }
    return matchesSearch;
  });

  const getTypeIcon = (type: string, isActive: boolean) => {
    const className = `w-4 h-4 ${isActive ? "text-blue-400" : "text-slate-400"}`;
    switch (type) {
      case "VIDEO": return <Play className={className} />;
      case "LAB": return <BookOpen className={className} />;
      default: return <FileText className={className} />;
    }
  };

  return (
    <aside className="w-[320px] h-screen bg-[#020617] border-r border-slate-800 flex flex-col shrink-0 flex-grow-0 hidden lg:flex">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">
          Course Navigation
        </h2>
        <h1 className="text-xl font-bold text-white mb-6 line-clamp-2">
          {courseTitle}
        </h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Unified Curriculum Timeline */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
        {filteredCurriculum.map((item, idx) => {
          
          // RENDER CHECKPOINT (Cisco Style Milestone Card)
          if (item.type === "CHECKPOINT") {
            return (
              <div key={item.id} className="pt-10 pb-6 relative group/checkpoint">
                {/* Visual Connector/Divider */}
                <div className="absolute top-0 left-0 right-0 flex items-center gap-4 px-4 h-10 opacity-40">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-blue-500/50" />
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-blue-500/50" />
                </div>

                <div className="px-2">
                  <Link
                    href={`/learn/${pathSlug}/checkpoint/quiz?quizId=${item.id}`}
                    className="group relative flex flex-col gap-3 p-5 rounded-2xl bg-gradient-to-br from-blue-600/20 via-blue-600/10 to-transparent border border-blue-500/30 hover:border-blue-400 transition-all shadow-lg shadow-blue-900/20 overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Trophy className="w-16 h-16 text-blue-400 rotate-12" />
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/40">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <span className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] block mb-0.5">
                          Course Milestone
                        </span>
                        <h3 className="text-sm font-black text-white leading-tight">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1 pt-3 border-t border-blue-500/20">
                      <span className="text-[11px] font-bold text-slate-400 group-hover:text-blue-300 transition-colors">
                        Required Assessment
                      </span>
                      <div className="flex items-center gap-1 text-[11px] font-black text-blue-400 group-hover:translate-x-1 transition-transform">
                        START <Play className="w-3 h-3 fill-current" />
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            );
          }

          // RENDER MODULE ACCORDION
          const isExpanded = expandedModules[item.id];
          const isActiveModule = item.id === currentModuleId;

          return (
            <div key={item.id}>
              <button 
                onClick={() => toggleModule(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    isActiveModule ? "bg-slate-900/50" : "hover:bg-slate-900/30"
                }`}
              >
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center shrink-0">
                        <span className="text-[10px] font-black text-slate-500">
                            {idx + 1}
                        </span>
                    </div>
                    <span className={`text-sm font-bold text-left ${isActiveModule ? "text-white" : "text-slate-400"}`}>
                        {item.title}
                    </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1 space-y-1 ml-8 pr-2">
                      {(item.lessons || []).map((lesson: any) => {
                        const isActive = lesson.id === currentLessonId;
                        return (
                          <Link 
                            key={lesson.id}
                            href={`/learn/${pathSlug}/${item.id}/${lesson.id}`}
                            className={`group flex items-center gap-3 p-2.5 rounded-md transition-all ${
                                isActive 
                                ? "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500" 
                                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                            }`}
                          >
                            {getTypeIcon(lesson.type, isActive)}
                            <span className="text-sm font-medium truncate">
                                {lesson.title}
                            </span>
                            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />}
                          </Link>
                        );
                      })}

                      {/* Module-level Quiz Injection */}
                      {item.quiz && (
                        <Link
                          href={`/learn/${pathSlug}/${item.id}/quiz`}
                          className="group flex items-center gap-3 p-2.5 rounded-md transition-all text-purple-400 hover:text-purple-300 hover:bg-purple-900/20 mt-1 border-t border-slate-800/50 pt-2"
                        >
                          <ClipboardCheck className="w-4 h-4" />
                          <span className="text-sm font-bold truncate">
                            {item.quiz.title || "Module Review Quiz"}
                          </span>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
