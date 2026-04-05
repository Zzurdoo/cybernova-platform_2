"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import {
  BookOpen,
  Clock,
  TrendingUp,
  ArrowRight,
  Terminal,
  FileText,
  PlayCircle,
  FlaskConical,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";

interface ContentItem {
  id: string;
  type: "path" | "module" | "quiz" | "lesson" | "evelab";
  title: string;
  description: string;
  slug: string;
  level?: string;
  moduleCount?: number;
  lessonCount?: number;
  progress?: number;
  courseTitle?: string;
  courseSlug?: string;
  questionCount?: number;
  moduleId?: string;
  // EVE-Lab specific
  goldenFolder?: string;
  unlFilePath?: string;
  // Lesson specific
  lessonType?: string;
  xp?: number;
}

export default function LearnPage() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState("All");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      if (mounted) setLoading(true);
      try {
        const [pathsRes, modulesRes, quizzesRes, eveLabsRes, lessonsRes] =
          await Promise.all([
            fetch("/api/learning-paths"),
            fetch("/api/modules"),
            fetch("/api/quizzes"),
            fetch("/api/eve-labs"),
            fetch("/api/lessons"),
          ]);

        const pathsData = await pathsRes.json();
        const modulesData = await modulesRes.json();
        const quizzesData = await quizzesRes.json();
        const eveLabsData = await eveLabsRes.json();
        const lessonsData = await lessonsRes.json();

        if (!mounted) return;

        const stripHtml = (html: string) => {
          if (!html) return "";
          // Remove all HTML tags and decode common entities
          return html
            .replace(/<[^>]*>?/gm, "")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/'/g, "'")
            .trim();
        };

        const formattedPaths: ContentItem[] = pathsData.map((path: any) => ({
          id: path.id,
          type: "path",
          title: path.title,
          description: stripHtml(
            language === "AZ"
              ? path.description_az || path.description || ""
              : path.description || ""
          ),
          slug: path.slug,
          level: path.level,
          moduleCount: path.modules?.length || 0,
          lessonCount:
            path.modules?.reduce(
              (acc: number, mod: any) => acc + (mod.lessons?.length || 0),
              0
            ) || 0,
          progress: 0,
        }));

        const formattedModules: ContentItem[] = modulesData.map((mod: any) => ({
          id: mod.id,
          type: "module",
          title: mod.title,
          description: stripHtml(mod.description || ""),
          slug: mod.id,
          courseTitle: mod.learningPath?.title,
          courseSlug: mod.learningPath?.slug,
        }));

        const formattedQuizzes: ContentItem[] = quizzesData.map((quiz: any) => {
          const moduleTitle = quiz.module?.title || quiz.lesson?.module?.title;
          const courseTitle = quiz.module?.learningPath?.title || quiz.lesson?.module?.learningPath?.title || quiz.learningPath?.title;
          const courseSlug = quiz.module?.learningPath?.slug || quiz.lesson?.module?.learningPath?.slug || quiz.learningPath?.slug;
          const moduleId = quiz.module?.id || quiz.lesson?.module?.id;

          return {
            id: quiz.id,
            type: "quiz",
            title: quiz.title,
            description: `${quiz._count?.questions || 0} Questions • ${moduleTitle || "Assessment"}`,
            slug: quiz.id,
            courseTitle: courseTitle || "General",
            courseSlug: courseSlug || "system",
            moduleId: moduleId,
            questionCount: quiz._count?.questions || 0,
          };
        });

        const formattedEveLabs: ContentItem[] = eveLabsData.map((lab: any) => ({
          id: lab.id,
          type: "evelab",
          title: lab.title,
          description: lab.description || "Network topology lab using EVE-NG simulator.",
          slug: lab.id,
          goldenFolder: lab.goldenFolder,
          unlFilePath: lab.unlFilePath,
        }));

        const formattedLessons: ContentItem[] = lessonsData.map((lesson: any) => ({
          id: lesson.id,
          type: "lesson",
          title: lesson.title,
          description: lesson.content 
            ? stripHtml(lesson.content).slice(0, 120) 
            : `${lesson.type} • ${lesson.module?.title || ""}`,
          slug: lesson.id,
          courseTitle: lesson.module?.learningPath?.title,
          courseSlug: lesson.module?.learningPath?.slug,
          moduleId: lesson.moduleId,
          lessonType: lesson.type,
          xp: lesson.xp,
        }));

        setItems([
          ...formattedPaths,
          ...formattedModules,
          ...formattedQuizzes,
          ...formattedEveLabs,
          ...formattedLessons,
        ]);
      } catch (err) {
        console.error("Error fetching content:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => { mounted = false; };
  }, [language]);

  const tabs = [
    { id: "All", label: t.learn.tabs.all },
    { id: "Path", label: t.learn.tabs.path },
    { id: "Modules", label: t.learn.tabs.modules },
    { id: "Lessons", label: t.learn.tabs.lessons },
    { id: "Labs", label: t.learn.tabs.labs },
    { id: "Quiz", label: t.learn.tabs.quiz },
  ];

  const filteredItems = items.filter((item) => {
    if (activeTab === "All")
      return ["path", "module", "quiz"].includes(item.type);
    if (activeTab === "Path") return item.type === "path";
    if (activeTab === "Modules") return item.type === "module";
    if (activeTab === "Lessons") return item.type === "lesson";
    if (activeTab === "Labs") return item.type === "evelab";
    if (activeTab === "Quiz") return item.type === "quiz";
    return false;
  });

  const getLevelColor = (level?: string) => {
    switch (level) {
      case "Beginner": return "text-green-400 bg-green-500/10 border-green-500/30";
      case "Intermediate": return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "Advanced": return "text-red-400 bg-red-500/10 border-red-500/30";
      default: return "text-slate-400 bg-slate-500/10 border-slate-500/30";
    }
  };

  const getLessonIcon = (type?: string) => {
    switch (type) {
      case "VIDEO": return <PlayCircle className="w-3 h-3" />;
      case "LAB": return <Terminal className="w-3 h-3" />;
      default: return <FileText className="w-3 h-3" />;
    }
  };

  const getLessonTypeColor = (type?: string) => {
    switch (type) {
      case "VIDEO": return "text-red-400 bg-red-500/10 border-red-500/30";
      case "LAB": return "text-orange-400 bg-orange-500/10 border-orange-500/30";
      default: return "text-blue-400 bg-blue-500/10 border-blue-500/30";
    }
  };

  const getItemHref = (item: ContentItem) => {
    if (item.type === "path") return `/learn/${item.slug}`;
    if (item.type === "quiz") return `/learn/${item.courseSlug}/${item.moduleId}/quiz`;
    if (item.type === "module") return `/learn/${item.courseSlug}/${item.slug}`;
    if (item.type === "lesson") return `/courses/${item.courseSlug}/lesson/${item.id}`;
    return "#";
  };

  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {t.learn.title}
          </h1>
          <p className="text-slate-400 text-lg">{t.learn.subtitle}</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-[#0B0F1A] shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                  : "bg-[#161E2E]/50 text-slate-400 border border-slate-700/50 hover:border-primary/50 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-slate-400">
            <Clock className="w-8 h-8 mx-auto mb-3 animate-spin text-primary" />
            <p>Loading...</p>
          </div>
        )}

        {/* EVE Labs Tab - Special Layout */}
        {!loading && activeTab === "Labs" && (
          <div>
            {filteredItems.length === 0 ? (
              <div className="text-center py-20 text-slate-400 bg-[#161E2E]/30 rounded-2xl border border-slate-800">
                <FlaskConical className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p className="text-lg font-semibold text-slate-300 mb-2">No Labs Available Yet</p>
                <p className="text-sm text-slate-500">EVE-NG topology labs will appear here once uploaded by admin.</p>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="group relative h-full p-6 rounded-2xl bg-[#161E2E]/50 border border-slate-700/50 hover:border-orange-500/50 transition-all duration-300 overflow-hidden flex flex-col">
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative z-10 flex flex-col h-full">
                        <div className="mb-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border text-orange-400 bg-orange-500/10 border-orange-500/30">
                            <FlaskConical className="w-3 h-3" />
                            EVE-NG Lab
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-slate-400 text-sm mb-6 flex-grow line-clamp-3">
                          {item.description}
                        </p>
                        <div className="mt-auto">
                          {item.goldenFolder && (
                            <p className="text-xs text-slate-500 mb-4">
                              Config folder: <span className="font-mono text-slate-400">{item.goldenFolder}</span>
                            </p>
                          )}
                          <a
                            href="http://localhost:5000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-bold hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all"
                          >
                            <Terminal className="w-4 h-4" />
                            Start Lab
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Lessons Tab - Special Layout */}
        {!loading && activeTab === "Lessons" && (
          <div>
            {filteredItems.length === 0 ? (
              <div className="text-center py-20 text-slate-400 bg-[#161E2E]/30 rounded-2xl border border-slate-800">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p className="text-lg">{t.learn.noContent}</p>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link href={getItemHref(item)}>
                      <div className="group relative h-full p-6 rounded-2xl bg-[#161E2E]/50 border border-slate-700/50 hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col h-full">
                          <div className="mb-4 flex items-center justify-between">
                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${getLessonTypeColor(item.lessonType)}`}>
                              {getLessonIcon(item.lessonType)}
                              {item.lessonType || "TEXT"}
                            </span>
                            {item.xp && (
                              <span className="text-xs font-mono text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/30">
                                +{item.xp} XP
                              </span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-slate-400 text-sm mb-4 flex-grow line-clamp-2">{item.description}</p>
                          <div className="mt-auto">
                            {item.courseTitle && (
                              <span className="text-xs text-slate-500 italic">Part of: {item.courseTitle}</span>
                            )}
                            <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-3 transition-all mt-3">
                              <span>{t.common.startLearning}</span>
                              <ArrowRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* All Other Tabs (All, Path, Modules, Quiz) */}
        {!loading && activeTab !== "Labs" && activeTab !== "Lessons" && (
          filteredItems.length > 0 ? (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={`${item.type}-${item.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={getItemHref(item)}>
                    <div className="group relative h-full p-6 rounded-2xl bg-[#161E2E]/50 border border-slate-700/50 hover:border-primary/50 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative z-10 flex flex-col h-full">
                        <div className="mb-4">
                          {item.type === "path" ? (
                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${getLevelColor(item.level)}`}>
                              <TrendingUp className="w-3 h-3" />
                              {item.level}
                            </span>
                          ) : item.type === "quiz" ? (
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border text-purple-400 bg-purple-500/10 border-purple-500/30">
                              <Clock className="w-3 h-3" />
                              Quiz
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border text-cyan-400 bg-cyan-500/10 border-cyan-500/30">
                              <BookOpen className="w-3 h-3" />
                              {item.courseTitle}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-grow">
                          {item.description}
                        </p>
                        <div className="mt-auto">
                          {item.type === "path" ? (
                            <>
                              <div className="flex items-center gap-4 mb-4 text-sm text-slate-400">
                                <div className="flex items-center gap-1">
                                  <BookOpen className="w-4 h-4" />
                                  <span>{item.moduleCount} {t.common.modules}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{item.lessonCount} {t.common.lessons}</span>
                                </div>
                              </div>
                              <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs text-slate-400">{t.dashboard.progress}</span>
                                  <span className="text-xs font-bold text-primary">{item.progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-slate-800/50 rounded-full overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-primary to-blue-500" style={{ width: `${item.progress}%` }} />
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="mt-2 text-sm text-slate-500 italic">
                              {t.common.partOf} {item.courseTitle}
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-primary font-bold group-hover:gap-3 transition-all mt-4">
                            <span>{t.common.startLearning}</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-20 text-slate-400 bg-[#161E2E]/30 rounded-2xl border border-slate-800">
              <p>{t.learn.noContent}</p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
