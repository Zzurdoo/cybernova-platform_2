"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { markLessonComplete } from "@/actions/progress";

interface MarkCompleteButtonProps {
    lessonId: string;
    courseSlug: string;
    initialCompletedState: boolean;
}

export default function MarkCompleteButton({ lessonId, courseSlug, initialCompletedState }: MarkCompleteButtonProps) {
    const [isPending, startTransition] = useTransition();

    const handleComplete = () => {
        startTransition(async () => {
            try {
                await markLessonComplete(lessonId, courseSlug);
                toast.success("Lesson marked as complete! +XP awarded.");
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : "Action failed.";
                toast.error(message);
            }
        });
    };

    if (initialCompletedState) {
        return (
            <div className="w-full flex items-center justify-center p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Completed</span>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={handleComplete}
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
            {isPending ? (
                <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
            ) : (
                <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Mark as Complete</span>
                </>
            )}
        </button>
    );
}
