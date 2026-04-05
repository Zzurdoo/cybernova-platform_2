"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Clock,
  Play,
  FileText,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import { markLessonComplete } from "@/actions/progress";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import CoursePlayerSidebar from "./CoursePlayerSidebar";
import CoursePlayerTopBar from "./CoursePlayerTopBar";
import InlineQuiz from "./InlineQuiz";

interface Lesson {
  id: string;
  title: string;
  content: string;
  type: string;
  order: number;
  xp: number;
  quiz?: any;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  quiz?: any;
}

interface FullPathData {
  id: string;
  title: string;
  slug: string;
  modules: Module[];
  quizzes?: any[];
}

interface LessonDetailClientProps {
  fullPathData: FullPathData;
  curriculum: any[];
  currentLesson: Lesson;
  currentModule: Module;
  pathSlug: string;
  moduleId: string;
  lessonId: string;
  isCompleted: boolean;
}

export default function LessonDetailClient({
  fullPathData,
  curriculum,
  currentLesson,
  currentModule,
  pathSlug,
  moduleId,
  lessonId,
  isCompleted,
}: LessonDetailClientProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [completing, setCompleting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Scroll to top on lesson change
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
    }
  }, [lessonId]);

  const handleComplete = async () => {
    if (isCompleted) {
        // Just go to next
        navigateToNext();
        return;
    }
    setCompleting(true);
    try {
      const result = await markLessonComplete(lessonId, pathSlug);
      if (result.success) {
        setShowToast(true);
        setTimeout(() => {
           navigateToNext();
        }, 2000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCompleting(false);
    }
  };

  const navigateToNext = () => {
    const currentIndex = currentModule.lessons.findIndex((l) => l.id === lessonId);
    const nextInMod = currentModule.lessons[currentIndex + 1];
    
    if (nextInMod) {
        router.push(`/learn/${pathSlug}/${moduleId}/${nextInMod.id}`);
    } else if (currentModule.quiz) {
        router.push(`/learn/${pathSlug}/${moduleId}/quiz`);
    } else {
        // Go to next module or path detail
        router.push(`/learn/${pathSlug}`);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "VIDEO": return <Play className="w-4 h-4" />;
      case "LAB": return <BookOpen className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "VIDEO": return "bg-purple-500/10 border-purple-500/30 text-purple-400";
      case "LAB": return "bg-orange-500/10 border-orange-500/30 text-orange-400";
      default: return "bg-blue-500/10 border-blue-500/30 text-blue-400";
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#020617]">
      {/* 1. LEFT SIDEBAR */}
      <CoursePlayerSidebar 
        curriculum={curriculum}
        currentLessonId={lessonId}
        currentModuleId={moduleId}
        pathSlug={pathSlug}
        courseTitle={fullPathData.title}
      />

      {/* 2. RIGHT CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        <CoursePlayerTopBar 
          courseTitle={fullPathData.title}
          moduleTitle={currentModule.title}
          pathSlug={pathSlug}
        />

        <main 
          ref={scrollRef}
          className="flex-1 overflow-y-auto custom-scrollbar bg-[#020617]"
        >
          <div className="max-w-4xl mx-auto px-6 md:px-12 py-12 pb-32">
            {/* Header Section */}
            <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center gap-3 mb-6">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getTypeColor(currentLesson.type)}`}>
                  {currentLesson.type}
                </span>
                <div className="h-1 w-8 bg-blue-600 rounded-full" />
              </div>

              <h1 className="text-4xl md:text-5xl font-black text-white mb-6 leading-[1.1] tracking-tight">
                {currentLesson.title}
              </h1>
              
              <div className="h-0.5 w-full bg-gradient-to-r from-blue-600/50 to-transparent" />
            </div>

            {/* Main Content Area */}
            <div className="prose prose-invert prose-blue max-w-none prose-headings:font-bold prose-p:text-slate-300 prose-p:leading-relaxed prose-lg">
                <div
                className="markdown-content space-y-6"
                dangerouslySetInnerHTML={{
                    __html: currentLesson.content
                    .replace(/\n/g, "<br/>")
                    .replace(
                        /###\s+(.+)/g,
                        '<h3 class="text-2xl font-bold text-white mt-10 mb-4 border-l-4 border-blue-500 pl-4">$1</h3>',
                    )
                    .replace(
                        /##\s+(.+)/g,
                        '<h2 class="text-3xl font-black text-white mt-12 mb-6 tracking-tight">$1</h2>',
                    )
                    .replace(
                        /#\s+(.+)/g,
                        '<h1 class="text-4xl font-black text-white mb-8">$1</h1>',
                    )
                    .replace(
                        /\*\*(.+?)\*\*/g,
                        '<strong class="text-blue-400 font-bold">$1</strong>',
                    )
                    .replace(
                        /```(.+?)```/gs,
                        '<pre class="bg-[#0f172a] border border-slate-700/50 p-6 rounded-xl overflow-x-auto my-8 shadow-inner shadow-black/20"><code>$1</code></pre>',
                    )
                    .replace(
                        /`(.+?)`/g,
                        '<code class="bg-blue-900/30 px-1.5 py-0.5 rounded text-blue-300 font-mono text-sm">$1</code>',
                    )
                }}
                />
            </div>
            
            {/* INLINE LESSON QUIZ (Absolute Bottom of Content) */}
            {currentLesson.quiz ? (
                currentLesson.quiz.questions?.length > 0 ? (
                    <InlineQuiz quiz={currentLesson.quiz} />
                ) : (
                    <p className="text-slate-500 italic text-center mt-8 py-10 border border-dashed border-slate-800 rounded-2xl">
                        Found quiz but no questions (Check Admin Panel)
                    </p>
                )
            ) : null}

            {/* Footer Completion Action */}
            <div className="mt-20 pt-10 border-t border-slate-800 flex flex-col items-center gap-6">
                <div className="p-4 rounded-xl bg-blue-600/5 border border-blue-500/10 text-center max-w-md w-full mb-4">
                    <p className="text-sm text-slate-400 font-medium">Ready to continue your journey?</p>
                </div>
                <motion.button
                    whileHover={!completing ? { scale: 1.02, y: -2 } : {}}
                    whileTap={!completing ? { scale: 0.98 } : {}}
                    onClick={handleComplete}
                    disabled={completing}
                    className={`
                        relative group px-12 py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-4 transition-all w-full md:w-auto min-w-[300px]
                        ${isCompleted
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20"
                        : "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_10px_30px_rgba(37,99,235,0.3)] hover:shadow-[0_15px_40px_rgba(37,99,235,0.4)]"
                        }
                        ${completing ? "opacity-70 cursor-wait" : ""}
                    `}
                >
                    {completing ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : isCompleted ? (
                        <>
                        <CheckCircle2 className="w-6 h-6" />
                        <span>Continue Next →</span>
                        </>
                    ) : (
                        <>
                        <span>Mark as Finished</span>
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </motion.button>
                
                <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.2em] mt-4">
                    Lesson {currentLesson.order} of {currentModule.lessons.length} • {currentLesson.xp} XP Available
                </p>
            </div>
          </div>
        </main>
      </div>

      {/* XP Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-10 right-10 z-50 flex items-center gap-4 px-8 py-5 rounded-2xl bg-[#0f172a] border border-blue-500/30 backdrop-blur-xl shadow-2xl shadow-blue-500/20"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.5)]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <span className="text-white font-black text-xl tracking-tight">PROGRESS SECURED</span>
              <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">
                +{currentLesson.xp} XP EARNED
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
