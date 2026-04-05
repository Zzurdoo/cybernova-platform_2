"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import {
  BookOpen,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Play,
  FileText,
} from "lucide-react";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";

interface Lesson {
  id: string;
  title: string;
  type: string;
  order: number;
  xp: number;
  completed: boolean;
  locked: boolean;
}

interface ModuleData {
  id: string;
  title: string;
  description: string;
  progress: number;
  lessons: Lesson[];
}

interface ModuleDetailClientProps {
  moduleData: ModuleData | null;
  pathSlug: string;
  moduleId: string;
}

export default function ModuleDetailClient({
  moduleData,
  pathSlug,
  moduleId,
}: ModuleDetailClientProps) {
  const { t } = useLanguage();

  if (!moduleData) {
    return (
      <main className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="text-white text-center">Module not found</div>
          <Link
            href={`/learn/${pathSlug}`}
            className="block text-center text-primary mt-4 hover:underline"
          >
            Return to Path
          </Link>
        </div>
      </main>
    );
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "VIDEO":
        return <Play className="w-4 h-4" />;
      case "LAB":
        return <BookOpen className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "VIDEO":
        return "bg-purple-500/10 border-purple-500/30 text-purple-400";
      case "LAB":
        return "bg-orange-500/10 border-orange-500/30 text-orange-400";
      default:
        return "bg-blue-500/10 border-blue-500/30 text-blue-400";
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        {/* Back Button */}
        <Link href={`/learn/${pathSlug}`}>
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors mb-8 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Path</span>
          </motion.button>
        </Link>

        {/* Module Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            {moduleData.title}
          </h1>
          <div
            className="text-slate-400 text-lg mb-6 prose prose-invert prose-slate prose-a:text-cyan-400 w-full max-w-full overflow-x-hidden break-words [word-break:break-word]"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(moduleData.description || "", { 
                ADD_TAGS: ['iframe', 'img'], 
                ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'style', 'width', 'height', 'class'], 
                ALLOWED_CSS_PROPS: ['float', 'display', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'width', 'height', 'color', 'background-color', 'text-align'],
                ALLOW_DATA_ATTR: true,
                ADD_DATA_URI_TAGS: ['img', 'iframe'] 
            } as any) }}
          />

          {/* Module Progress */}
          <div className="p-6 rounded-xl bg-[#161E2E]/50 border border-slate-700/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white font-bold">Module Progress</span>
              <span className="text-2xl font-bold text-primary">
                {moduleData.progress}%
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${moduleData.progress}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-primary to-blue-500"
              />
            </div>
          </div>
        </motion.div>

        {/* Lessons List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-6">
            <span className="w-1.5 h-8 bg-primary rounded-full shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
            Lessons
          </h2>

          {moduleData.lessons.map((lesson, index) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.08 }}
            >
              <Link
                href={
                  lesson.locked
                    ? "#"
                    : `/learn/${pathSlug}/${moduleId}/${lesson.id}`
                }
                className={lesson.locked ? "pointer-events-none" : ""}
              >
                <div
                  className={`group p-5 rounded-xl bg-[#161E2E]/50 border transition-all ${
                    lesson.locked
                      ? "border-slate-700/30 opacity-50"
                      : "border-slate-700/50 hover:border-primary/50 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Order Number */}
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-lg border ${
                        lesson.completed
                          ? "bg-green-500/10 border-green-500/30"
                          : "bg-primary/10 border-primary/30"
                      }`}
                    >
                      {lesson.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : lesson.locked ? (
                        <Lock className="w-5 h-5 text-slate-500" />
                      ) : (
                        <span className="text-primary font-bold">
                          {lesson.order}
                        </span>
                      )}
                    </div>

                    {/* Lesson Info */}
                    <div className="flex-1">
                      <h3
                        className={`text-lg font-bold mb-1 transition-colors ${
                          lesson.locked
                            ? "text-slate-500"
                            : "text-white group-hover:text-primary"
                        }`}
                      >
                        {lesson.title}
                      </h3>
                      <div className="flex items-center gap-3">
                        <div
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${getTypeColor(lesson.type)}`}
                        >
                          {getTypeIcon(lesson.type)}
                          {lesson.type}
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 text-sm">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{lesson.xp} XP</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    {lesson.completed && (
                      <div className="px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30">
                        <span className="text-green-400 text-sm font-bold">
                          Completed
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
