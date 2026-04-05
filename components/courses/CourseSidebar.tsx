"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlayCircle, FileText, Terminal, CheckCircle2, Lock } from "lucide-react";

interface Lesson {
    id: string;
    title: string;
    type: string;
    order: number;
    xp: number;
}

interface Module {
    id: string;
    title: string;
    order: number;
    lessons: Lesson[];
}

interface CourseSidebarProps {
    courseSlug: string;
    modules: Module[];
    completedLessons: string[];
}

export default function CourseSidebar({ courseSlug, modules, completedLessons }: CourseSidebarProps) {
    const pathname = usePathname();

    const getLessonIcon = (type: string, isActive: boolean) => {
        const iconClasses = `w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-500"}`;
        switch (type) {
            case "VIDEO":
                return <PlayCircle className={iconClasses} />;
            case "TEXT":
                return <FileText className={iconClasses} />;
            case "LAB":
                return <Terminal className={iconClasses} />;
            default:
                return <FileText className={iconClasses} />;
        }
    };

    return (
        <div className="flex flex-col w-full">
            {modules.map((mod, index) => (
                <div key={mod.id} className="w-full">
                    {/* Module Header */}
                    <div className="px-6 py-3 bg-[#161E2E] sticky top-0 z-10 border-y border-slate-800/50 mt-4 first:mt-0 shadow-sm flex items-center justify-between">
                        <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                            {index + 1}. {mod.title}
                        </h2>
                    </div>

                    {/* Lessons List */}
                    <div className="flex flex-col py-2 w-full">
                        {mod.lessons.map((lesson) => {
                            const lessonUrl = `/courses/${courseSlug}/lesson/${lesson.id}`;
                            const isActive = pathname === lessonUrl;

                            return (
                                <Link
                                    key={lesson.id}
                                    href={lessonUrl}
                                    className={`group flex items-center justify-between px-6 py-3 transition-colors ${isActive
                                        ? "bg-slate-800/80 border-l-2 border-cyan-400"
                                        : "border-l-2 border-transparent hover:bg-slate-800/30"
                                        }`}
                                >
                                    <div className="flex items-center gap-3 w-full">
                                        {getLessonIcon(lesson.type, isActive)}
                                        <span
                                            className={`text-sm font-medium leading-tight ${isActive ? "text-cyan-400" : "text-slate-300 group-hover:text-white"
                                                }`}
                                        >
                                            {lesson.title}
                                        </span>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                        {/* Mock complete icon placeholder */}
                                        {completedLessons.includes(lesson.id) ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                        ) : (
                                            <span className="text-[10px] font-mono text-slate-500">{lesson.xp}XP</span>
                                        )}
                                    </div>
                                </Link>
                            );
                        })}
                        {mod.lessons.length === 0 && (
                            <div className="px-6 py-3 text-xs text-slate-500 italic">
                                No lessons available.
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
