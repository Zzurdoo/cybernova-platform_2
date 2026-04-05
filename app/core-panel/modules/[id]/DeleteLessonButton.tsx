"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { deleteLesson } from "@/actions/lesson";

export default function DeleteLessonButton({ lessonId, title }: { lessonId: string, title: string }) {
    const [isPending, startTransition] = useTransition();

    const handleDelete = () => {
        if (!window.confirm(`Are you sure you want to delete the lesson "${title}"? This cannot be undone.`)) {
            return;
        }

        startTransition(async () => {
            try {
                const res = await deleteLesson(lessonId);
                if (res.success) {
                    toast.success("Lesson deleted successfully");
                } else {
                    toast.error("Failed to delete lesson");
                }
            } catch (error: any) {
                toast.error(error.message || "An error occurred");
            }
        });
    };

    return (
        <button 
            onClick={handleDelete}
            disabled={isPending}
            className="btn btn-sm btn-danger transition-all disabled:opacity-50"
            title="Delete Lesson"
        >
            {isPending ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-trash"></i>}
        </button>
    );
}
