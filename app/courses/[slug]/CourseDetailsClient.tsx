"use client";

import { useState } from "react";
import {
  CheckCircle2,
  PlayCircle,
  Clock,
  BookOpen,
  Star,
  Users,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Share2,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { enrollInPath } from "@/actions/user";

interface CourseDetailsProps {
  courseId: string;
}

export default function CourseDetailsClient({ courseId }: CourseDetailsProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "modules">("overview");
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [openModules, setOpenModules] = useState<Record<number, boolean>>({
    0: true, // First module open by default
  });

  const pathname = usePathname();

  const handleEnroll = async () => {
    // 1. Auth Check
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=${pathname}`);
      return;
    }

    // 2. Subscription Check
    if (session?.user?.subscriptionTier === "FREE") {
      router.push("/pricing");
      return;
    }

    // 3. Subscribed -> Trigger Enrollment
    setIsEnrolling(true);
    try {
      // In this context, courseId IS the learningPathId
      const result = await enrollInPath(courseId);
      
      if (result.success && result.moduleId && result.lessonId) {
          // Success: Redirect directly to the Course Player (lesson view)
          router.push(`/learn/${courseId}/${result.moduleId}/${result.lessonId}`);
      } else if (result.success && result.moduleId) {
          // Fallback if no lessonId returned
          router.push(`/learn/${courseId}/${result.moduleId}`);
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

  const toggleModule = (index: number) => {
    setOpenModules((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // Mock Data
  const course = {
    title: "CCNA (Cisco Certified Network Associate)",
    subtitle:
      "Complete preparation for the CCNA 200-301 exam. Master networking fundamentals, IP connectivity, security, automation, and advanced routing protocols.",
    level: "Intermediate",
    duration: "120 hours",
    lessons: "180 lessons",
    students: "3,450 students",
    rating: "4.9 rating",
    instructor: "Farid Hasanov",
    price: "$299",
    modules: [
      {
        title: "Module 1: Network Fundamentals",
        lessonsCount: "12 Lessons",
        duration: "4.5 hours",
        lessons: [
          { title: "Introduction to Networking", duration: "15:00" },
          { title: "OSI and TCP/IP Models", duration: "25:30" },
          { title: "Network Topologies", duration: "18:45" },
        ],
      },
      {
        title: "Module 2: Network Access",
        lessonsCount: "15 Lessons",
        duration: "6.2 hours",
        lessons: [
          { title: "Ethernet Concepts", duration: "20:00" },
          { title: "Switching Fundamentals", duration: "32:15" },
          { title: "VLANs and Inter-VLAN Routing", duration: "45:00" },
        ],
      },
      {
        title: "Module 3: IP Connectivity",
        lessonsCount: "22 Lessons",
        duration: "8.5 hours",
        lessons: [
          { title: "IPv4 Routing Basics", duration: "22:10" },
          { title: "OSPFv2 Fundamentals", duration: "40:20" },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      {/* ── 1. HEADER ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-950 pt-32 pb-16 relative border-b border-slate-800/60">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/10 to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 md:px-6 max-w-7xl relative z-10 flex flex-col lg:flex-row gap-12">
          
          {/* Header Left Content */}
          <div className="flex-1 lg:pr-8">
            <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-6 tracking-wide">
              {course.level}
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
              {course.title}
            </h1>
            <p className="text-slate-300 text-lg md:text-xl leading-relaxed max-w-3xl mb-8">
              {course.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                {course.duration}
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                {course.lessons}
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-500" />
                {course.students}
              </div>
              <div className="flex items-center gap-2 text-yellow-500">
                <Star className="w-4 h-4 fill-current" />
                {course.rating}
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-800/50 text-slate-400">
              Taught by <span className="font-bold text-white">{course.instructor}</span>
            </div>
          </div>

          {/* Sticky Pricing Card */}
          <div className="w-full lg:w-[400px] shrink-0">
            <div className="bg-[#161E2E]/90 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-2xl sticky top-28">
              
              <button 
                disabled={isEnrolling}
                onClick={handleEnroll}
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl mb-4 transition-colors duration-200 shadow-[0_0_20px_rgba(37,99,235,0.3)] flex items-center justify-center gap-2"
              >
                {isEnrolling ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enrolling...
                  </>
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

      {/* ── 2. TAB SYSTEM & CONTENT ─────────────────────────────────────────── */}
      <div className="container mx-auto px-4 md:px-6 max-w-7xl py-12 flex flex-col lg:flex-row gap-12">
        <div className="flex-1 lg:max-w-3xl">
          
          {/* Tabs List */}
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
                    layoutId="courseTab"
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
              transition={{ duration: 0.3 }}
              className="space-y-12"
            >
              <section>
                <h3 className="text-2xl font-bold text-white mb-4">Introduction</h3>
                <p className="text-slate-400 leading-relaxed text-lg">
                  Welcome to the definitive course on Cisco. Whether you're starting from scratch or looking to solidify your networking foundations, this course bridges the gap between theory and practical real-world skills.
                </p>
              </section>

              <section>
                <h3 className="text-2xl font-bold text-white mb-6">What you will learn</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "Configure and verify IPv4 and IPv6 addressing.",
                    "Build simple LANs and implement VLANs.",
                    "Configure and verify OSPFv2 (single-area).",
                    "Implement network security fundamentals.",
                    "Understand SDN and network automation.",
                    "Troubleshoot connectivity issues in real environments.",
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
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <p className="text-slate-400 leading-relaxed">
                    This course is built on a structured progression through 12 dedicated modules. You’ll engage with instructional video lectures, interactive quizzes, and hands-on Packet Tracer labs simulating real enterprise network environments.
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
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {course.modules.map((module, idx) => {
                const isOpen = openModules[idx];
                return (
                  <div
                    key={idx}
                    className="border border-white/5 rounded-xl overflow-hidden bg-[#121A2A]"
                  >
                    <button
                      onClick={() => toggleModule(idx)}
                      className="w-full flex items-center justify-between p-5 bg-slate-900 hover:bg-slate-800/80 transition-colors text-left"
                    >
                      <span className="font-bold text-white text-lg pr-4">
                        {module.title}
                      </span>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="hidden sm:inline-block text-sm text-slate-400">
                          {module.lessonsCount} • {module.duration}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-2 space-y-1 bg-[#121A2F]">
                            {module.lessons.map((lesson, lIdx) => (
                              <div
                                key={lIdx}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800 transition-colors group cursor-pointer"
                              >
                                <div className="flex items-center gap-4">
                                  <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0 group-hover:bg-cyan-500/20 transition-colors">
                                    <PlayCircle className="w-4 h-4 text-cyan-400" />
                                  </div>
                                  <span className="text-slate-300 group-hover:text-white transition-colors font-medium">
                                    {lesson.title}
                                  </span>
                                </div>
                                <span className="text-sm text-slate-500 shrink-0">
                                  {lesson.duration}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
