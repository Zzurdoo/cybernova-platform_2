"use client";

import Link from "next/link";
import { Flame, Star, BookOpen, PlayCircle, Trophy } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

// ─── Types ────────────────────────────────────────────────────────────────────
interface EnrolledCourse {
  id: string;
  title: string;
  completionPercentage: number;
  completedLessons: number;
  totalLessons: number;
  nextLessonUrl: string;
}

interface DashboardData {
  totalXP: number;
  currentStreak: number;
  totalCompletedLessons: number;
  enrolledCourses: EnrolledCourse[];
}

interface DashboardClientProps {
  userName: string;
  data: DashboardData;
}

// ─── Rank helper (pure logic, not translated — ranks are in t.leaderboard.ranks) ─
function getRankLabel(
  xp: number,
  t: ReturnType<typeof useLanguage>["t"],
): string {
  if (xp > 5000) return t.leaderboard.ranks.elite;
  if (xp > 1000) return t.leaderboard.ranks.specialist;
  if (xp > 300) return t.leaderboard.ranks.apprentice;
  return t.leaderboard.ranks.novice;
}

// ─── Client Component (owns all translated UI) ────────────────────────────────
export default function DashboardClient({ userName, data }: DashboardClientProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-slate-200">
      {/* Ambient Background Glow */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-cyan-900/20 to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">

        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            {/* Dynamic "Welcome back, {name}" — uses t.dashboard.welcomeBack */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-2">
              {t.dashboard.welcome}{" "}
              <span className="text-cyan-400">{userName}</span>
            </h1>
            <p className="text-slate-400 text-lg">{t.dashboard.pickUpWhereLeft}</p>
          </div>

          {/* Rank Badge */}
          <div className="flex items-center gap-3 px-5 py-3 bg-[#161E2E]/80 border border-slate-700 rounded-2xl backdrop-blur">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
                {t.dashboard.stats.rank}
              </p>
              <p className="text-lg font-bold text-white leading-tight">
                {getRankLabel(data.totalXP, t)}
              </p>
            </div>
          </div>
        </div>

        {/* ── Stat Cards ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 w-full">
          {/* Daily Streak */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-orange-500/10 to-[#161E2E] border border-orange-500/20 flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            <div className="p-4 bg-orange-500/20 rounded-2xl text-orange-400 shrink-0">
              <Flame className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
                {t.dashboard.stats.streak}
              </p>
              <p className="text-3xl font-extrabold text-white">
                {data.currentStreak}{" "}
                <span className="text-lg text-orange-400 font-medium">
                  {t.dashboard.activity.streakUnit}
                </span>
              </p>
            </div>
          </div>

          {/* Total XP */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-[#161E2E] border border-cyan-500/20 flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            <div className="p-4 bg-cyan-500/20 rounded-2xl text-cyan-400 shrink-0">
              <Star className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
                {t.dashboard.stats.xp}
              </p>
              <p className="text-3xl font-extrabold text-white">
                {data.totalXP.toLocaleString()}{" "}
                <span className="text-lg text-cyan-400 font-medium">XP</span>
              </p>
            </div>
          </div>

          {/* Completed Lessons */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-500/10 to-[#161E2E] border border-emerald-500/20 flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
            <div className="p-4 bg-emerald-500/20 rounded-2xl text-emerald-400 shrink-0">
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
                {t.dashboard.stats.achievements}
              </p>
              <p className="text-3xl font-extrabold text-white">
                {data.totalCompletedLessons}{" "}
                <span className="text-lg text-emerald-400 font-medium">
                  {t.common.lessons}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* ── Active Enrollments ─────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              {t.dashboard.myCourses.title}
            </h2>
            <Link
              href="/courses"
              className="text-cyan-400 font-semibold hover:text-cyan-300 transition-colors"
            >
              {t.dashboard.browseCatalog} →
            </Link>
          </div>

          {data.enrolledCourses.length === 0 ? (
            // ── Empty State ──
            <div className="flex flex-col items-center justify-center py-20 px-4 bg-[#161E2E]/50 border border-slate-800 border-dashed rounded-3xl">
              <BookOpen className="w-16 h-16 text-slate-600 mb-6" />
              <h3 className="text-xl font-bold text-white mb-2">
                {t.dashboard.myCourses.empty.title}
              </h3>
              <p className="text-slate-400 mb-8 max-w-md text-center">
                {t.dashboard.myCourses.empty.description}
              </p>
              <Link
                href="/courses"
                className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-cyan-500/20"
              >
                {t.dashboard.myCourses.empty.browse}
              </Link>
            </div>
          ) : (
            // ── Course Grid ──
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
              {data.enrolledCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col bg-[#161E2E] border border-slate-800 hover:border-cyan-500/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 group"
                >
                  <div className="p-8 flex-1">
                    <h3 className="text-xl font-bold text-white mb-6 group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {course.title}
                    </h3>

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-400">
                        {t.dashboard.progress}
                      </span>
                      <span className="text-sm font-bold text-white">
                        {course.completionPercentage}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-3 mb-4 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-cyan-400 h-3 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${course.completionPercentage}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-500 font-medium">
                      {course.completedLessons} {t.dashboard.history.completed}{" "}
                      {course.totalLessons} {t.common.lessons}
                    </p>
                  </div>

                  <div className="p-4 bg-slate-800/30 border-t border-slate-800 mt-auto">
                    <Link
                      href={course.nextLessonUrl}
                      className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-cyan-600/10 hover:bg-cyan-600 border border-cyan-500/30 hover:border-cyan-500 text-cyan-400 hover:text-white font-bold rounded-xl transition-all"
                    >
                      <PlayCircle className="w-5 h-5" />
                      {course.completionPercentage === 100
                        ? t.dashboard.continueLearning
                        : t.dashboard.continueLearning}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
