"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import {
  BookOpen,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Play,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Share2,
  Star,
  Users,
  Trophy,
  Award,
  ClipboardCheck
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Toast } from "@/components/ui/Toast";
import DOMPurify from "isomorphic-dompurify";
import { enrollInPath } from "@/actions/user";

interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  lessonCount: number;
  completedLessons: number;
  progress: number;
  lessons?: any[];
}

interface PathData {
  id: string;
  title: string;
  description: string;
  level: string;
  totalProgress: number;
  modules: Module[];
  quizzes?: any[];
}

export default function PathDetailClient({ pathSlug }: { pathSlug: string }) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const { data: session, status } = useSession();

  const [pathData, setPathData] = useState<PathData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Tabs & Accordion State
  const [activeTab, setActiveTab] = useState<"overview" | "modules">("overview");
  const [openModules, setOpenModules] = useState<Record<number, boolean>>({
    0: true, // Auto open first module
  });

  useEffect(() => {
    if (!pathSlug) return;
    setLoading(true);
    fetch(`/api/learning-paths/${pathSlug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Path not found");
        return res.json();
      })
      .then((data) => {
        const transformedData: PathData = {
          id: data.id,
          title: data.title,
          description:
            language === "AZ"
              ? data.description_az || data.description
              : data.description,
          level: data.level,
          totalProgress: data.totalProgress || 0,
          modules: data.modules.map((m: any) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            order: m.order,
            lessonCount: m.lessons?.length || 0,
            completedLessons: m.completedLessons || 0,
            progress: m.progress || 0,
            lessons: m.lessons || [], // Ensure array
          })),
        };
        setPathData(transformedData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching path:", err);
        setLoading(false);
      });
  }, [pathSlug, language]);

  const handleModuleClick = (moduleId: string, e: React.MouseEvent) => {
    if (status === "unauthenticated") {
      e.preventDefault();
      setShowToast(true);
      setTimeout(() => {
        router.push(`/login?callbackUrl=/learn/${pathSlug}`);
      }, 1000);
    } else {
      router.push(`/learn/${pathSlug}/${moduleId}`);
    }
  };

  const toggleModule = (index: number) => {
    setOpenModules((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleEnroll = async () => {
    // 1. Auth Check
    if (status === "unauthenticated") {
      setShowToast(true);
      setTimeout(() => {
        router.push(`/login?callbackUrl=/learn/${pathSlug}`);
      }, 1000);
      return;
    }

    // 2. Subscription Check
    if (session?.user?.subscriptionTier === "FREE") {
      router.push("/pricing");
      return;
    }

    // 3. Subscribed -> Trigger Enrollment
    if (!pathData) return;
    
    setIsEnrolling(true);
    try {
      const result = await enrollInPath(pathData.id);
      
      if (result.success && result.moduleId && result.lessonId) {
          // Success: Redirect directly to the Course Player (lesson view)
          router.push(`/learn/${pathSlug}/${result.moduleId}/${result.lessonId}`);
      } else if (result.success && result.moduleId) {
          // Fallback
          router.push(`/learn/${pathSlug}/${result.moduleId}`);
      } else if (result.redirect) {
          router.push(result.redirect);
      } else if (result.error) {
          alert(result.error);
      }
    } catch (err) {
      console.error("Enrollment failed:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsEnrolling(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#020617] pt-32 pb-20 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading course data...</div>
      </main>
    );
  }

  if (!pathData) {
    return (
      <main className="min-h-screen bg-[#020617] pt-32 pb-20 flex items-center justify-center flex-col gap-4">
        <div className="text-white text-xl">Path not found</div>
        <Link href="/learn" className="text-cyan-400 hover:underline">
          Return to Courses
        </Link>
      </main>
    );
  }

  // Calculate synthetic stats if API is missing parts
  const totalLessons = pathData.modules.reduce((acc, m) => acc + m.lessonCount, 0);

  return (
    <div className="min-h-screen bg-[#020617]">
      <AnimatePresence>
        {showToast && (
          <Toast message={t.auth?.loginRequired || "Login required"} onClose={() => setShowToast(false)} />
        )}
      </AnimatePresence>

      {/* ── 1. HEADER (Cisco NetAcad Style) ─────────────────────────────────── */}
      <div className="bg-slate-950 pt-32 pb-16 relative border-b border-slate-800/60 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/10 to-transparent pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10">
          
          <Link href="/learn" className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors mb-6 group text-sm">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Paths</span>
          </Link>

          <div className="flex flex-col lg:flex-row gap-12">
            {/* Header Left Content */}
            <div className="flex-1 lg:pr-8">
              <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6 tracking-wide">
                {pathData.level || "Intermediate"}
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-5xl font-extrabold text-white mb-6 leading-tight tracking-tight">
                {pathData.title}
              </h1>
              
              {/* Purified HTML Description */}
              <div
                className="text-slate-300 text-lg leading-relaxed max-w-3xl mb-8 prose prose-invert prose-a:text-cyan-400"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(pathData.description || "", { 
                    ADD_TAGS: ['iframe', 'img'], 
                    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'style', 'width', 'height', 'class'], 
                    ALLOWED_CSS_PROPS: ['float', 'display', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'width', 'height', 'color', 'background-color', 'text-align'],
                    ALLOW_DATA_ATTR: true,
                    ADD_DATA_URI_TAGS: ['img', 'iframe'] 
                } as any) }}
              />

              {/* Stats Bar */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400 font-medium">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  Estimated 40 hours
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-slate-500" />
                  {totalLessons} lessons
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500" />
                  3,450 students
                </div>
                <div className="flex items-center gap-2 text-yellow-500">
                  <Star className="w-4 h-4 fill-current" />
                  4.9 rating
                </div>
              </div>
            </div>

            {/* Sticky Pricing Sidebar */}
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="bg-[#0f172a] backdrop-blur-md rounded-2xl p-8 border border-white/5 shadow-2xl lg:sticky lg:top-28">
                
                <button
                  disabled={isEnrolling}
                  onClick={handleEnroll}
                  className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl mb-4 transition-colors duration-200 shadow-[0_0_20px_rgba(37,99,235,0.2)] flex items-center justify-center gap-2"
                >
                  {isEnrolling ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Enrolling...
                    </>
                  ) : pathData.totalProgress > 0 ? (
                    "Continue Learning →"
                  ) : (
                    "Enroll Now →"
                  )}
                </button>
                
                <div className="flex flex-col gap-3">
                  <button className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-slate-800/50 hover:bg-slate-800 text-slate-300 hover:text-white font-medium rounded-xl border border-white/5 transition-colors">
                    <Bookmark className="w-4 h-4" /> Save for Later
                  </button>
                  <button className="flex items-center justify-center gap-2 w-full py-3 px-6 text-slate-400 hover:text-white font-medium transition-colors">
                    <Share2 className="w-4 h-4" /> Share Course
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 2. TAB SYSTEM & CONTENT ─────────────────────────────────────────── */}
      <div className="container mx-auto px-4 md:px-6 max-w-7xl py-12 flex flex-col lg:flex-row gap-12">
        <div className="flex-1 lg:max-w-3xl">
          
          {/* Tabs Navigation (Simulating Shadcn TabsList) */}
          <div className="flex items-center gap-8 border-b border-slate-800 mb-8">
            {(["overview", "modules"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative pb-4 text-lg font-bold capitalize transition-colors duration-300 ${
                  activeTab === tab ? "text-cyan-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="courseTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]"
                  />
                )}
              </button>
            ))}
          </div>

          {/* ── 3. OVERVIEW TAB ─────────────────────────────────────────────── */}
          {activeTab === "overview" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <section>
                <h3 className="text-2xl font-bold text-white mb-4">Introduction</h3>
                <p className="text-slate-400 leading-relaxed text-lg">
                  This comprehensive learning path bridges the gap between theory and practical real-world networking scenarios. Master the skills required to design, implement, and troubleshoot enterprise networks.
                </p>
              </section>

              <section>
                <h3 className="text-2xl font-bold text-white mb-6">What you will learn</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6">
                  {[
                    "Configure and verify IPv4 and IPv6 addressing.",
                    "Build robust LANs and implement VLANs.",
                    "Configure and troubleshoot OSPFv2.",
                    "Implement network security fundamentals.",
                    "Understand SDN and basic network automation.",
                    "Solve critical connectivity issues in live environments.",
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
                      <span className="text-slate-300">{item}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-2xl font-bold text-white mb-4">Course Structure</h3>
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6">
                  <p className="text-slate-400 leading-relaxed">
                    This course is built on a structured progression through dedicated modules. You'll engage with instructional knowledge checks, interactive labs, and practical exams designed to test your mastery.
                  </p>
                </div>
              </section>
            </motion.div>
          )}

          {/* ── 4. MODULES TAB (ACCORDION) ──────────────────────────────────── */}
          {activeTab === "modules" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-6 px-1">
                <h2 className="text-xl font-bold text-white">Path Curriculum</h2>
                <span className="text-cyan-400 font-semibold">{pathData.totalProgress}% Completed</span>
              </div>

              {pathData.modules.map((module, idx) => {
                const isOpen = openModules[idx];
                return (
                  <div
                    key={module.id}
                    className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900"
                  >
                    {/* Accordion Header */}
                    <button
                      onClick={() => toggleModule(idx)}
                      className="w-full flex items-center justify-between p-5 bg-slate-900 hover:bg-slate-800/80 transition-colors text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                          <span className="text-cyan-400 font-bold text-sm">
                            {module.order}
                          </span>
                        </div>
                        <span className="font-bold text-white text-lg">
                          {module.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="hidden sm:inline-block text-sm text-slate-400">
                          {module.lessonCount > 0 ? `${module.lessonCount} Lessons` : "No Lessons"}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {/* Accordion Content */}
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden bg-[#0f172a]"
                        >
                          <div className="p-3 border-t border-slate-800/50">
                            {/* Render Lessons if they exist, otherwise show module click action */}
                            {module.lessons && module.lessons.length > 0 ? (
                              <div className="space-y-1">
                                {module.lessons.map((lesson: any, lIdx: number) => (
                                  <div
                                    key={lIdx}
                                    onClick={(e) => handleModuleClick(module.id, e)}
                                    className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800 transition-colors group cursor-pointer"
                                  >
                                    <div className="flex items-center gap-4">
                                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors shadow-inner">
                                        <PlayCircle className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                                      </div>
                                      <span className="text-slate-300 group-hover:text-white transition-colors font-medium">
                                        {lesson.title || `Lesson ${lIdx + 1}`}
                                      </span>
                                    </div>
                                    <span className="text-sm text-slate-500 shrink-0">
                                      {lesson.duration || "15:00"}
                                    </span>
                                  </div>
                                ))}

                                {/* Module-level Quiz Injection in Syllabus */}
                                {module.quiz && (
                                  <Link
                                    href={`/learn/${pathSlug}/${module.id}/quiz`}
                                    className="flex items-center justify-between p-4 mt-2 rounded-xl bg-purple-500/5 border border-purple-500/20 hover:bg-purple-500/10 transition-all group cursor-pointer"
                                  >
                                    <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                        <ClipboardCheck className="w-5 h-5 text-purple-400" />
                                      </div>
                                      <div>
                                        <span className="text-purple-100 group-hover:text-white transition-colors font-bold block">
                                          {module.quiz.title || "Module Assessment"}
                                        </span>
                                        <span className="text-[10px] text-purple-400/80 font-black uppercase tracking-widest">
                                          End of Module Review
                                        </span>
                                      </div>
                                    </div>
                                    <div className="px-4 py-1.5 rounded-lg bg-purple-600/20 text-purple-400 text-xs font-bold border border-purple-500/30 group-hover:bg-purple-600 transition-colors group-hover:text-white">
                                      Start Quiz
                                    </div>
                                  </Link>
                                )}
                              </div>
                            ) : (
                              // Fallback if API hasn't resolved underlying lessons
                              <div 
                                onClick={(e) => handleModuleClick(module.id, e)}
                                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/80 transition-colors cursor-pointer border border-dashed border-slate-700/50 m-2"
                              >
                                <div className="text-slate-400 text-sm max-w-2xl px-2" dangerouslySetInnerHTML={{ __html: module.description }} />
                                <button className="px-4 py-2 bg-cyan-600/20 text-cyan-400 rounded-lg text-sm font-bold hover:bg-cyan-600/30">
                                  Enter Module
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Course Checkpoint Injection */}
              {pathData.quizzes && pathData.quizzes.length > 0 && (
                <div className="pt-8 mt-8 border-t border-slate-800/50">
                  <div className="flex items-center gap-2 mb-6 px-1">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">Final Assessment</h2>
                  </div>
                  
                  {pathData.quizzes.map((quiz) => (
                    <motion.div
                      key={quiz.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="group relative bg-[#0f172a] rounded-2xl p-6 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 overflow-hidden shadow-2xl shadow-blue-500/5"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] pointer-events-none group-hover:bg-blue-500/10 transition-all" />
                      
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                            <Award className="w-7 h-7 text-blue-400" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                              {quiz.title}
                            </h3>
                            <p className="text-slate-400 text-sm font-medium">
                              {quiz.description || "Final comprehensive assessment for this course path."}
                            </p>
                          </div>
                        </div>
                        
                        <Link
                          href={`/learn/${pathSlug}/checkpoint/quiz?quizId=${quiz.id}`}
                          className="w-full md:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95 text-center"
                        >
                          Start Final Quiz
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
