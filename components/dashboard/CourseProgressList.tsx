"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, PlayCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface Course {
  id: string;
  title: string;
  progress: number;
  lastAccessed?: Date;
  slug: string; // Add slug for linking
}

interface CourseProgressListProps {
  courses: Course[];
}

export default function CourseProgressList({
  courses,
}: CourseProgressListProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">
          {t.dashboard.coursesInProgress}
        </h2>
        <Link
          href="/learn"
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          {t.common.viewDetails} <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-slate-600" />
          </div>
          <p className="text-sm text-slate-500">
            {t.dashboard.myCourses.empty.description}
          </p>
          <Link
            href="/learn"
            className="px-4 py-2 bg-[#06B6D4] hover:bg-[#06B6D4]/90 text-[#0B0F1A] text-sm font-bold rounded-lg transition-colors"
          >
            {t.dashboard.myCourses.empty.browse}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-[#0B0F1A] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-all group"
            >
              <div className="flex items-start gap-4">
                {/* Course Wrapper/Icon Placeholder (Mocking the book icon from image) */}
                <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white mb-2 truncate group-hover:text-[#06B6D4] transition-colors">
                    {course.title}
                  </h3>

                  {/* Progress Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-[#06B6D4] font-bold">
                        {course.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#06B6D4] rounded-full transition-all duration-500"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <ClockIcon className="w-3 h-3" />
                      {course.lastAccessed
                        ? formatTimeAgo(new Date(course.lastAccessed))
                        : "New"}
                    </span>

                    <Link
                      href={`/learn/${course.slug}`}
                      className="text-xs font-bold text-[#06B6D4] flex items-center gap-1 hover:underline"
                    >
                      <PlayCircle className="w-3 h-3" />
                      Continue
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Simple time ago formatter
function formatTimeAgo(date: Date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} mins ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
