"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteLearningPath } from "@/actions/admin";
import { Trash2 } from "lucide-react";

interface DeleteCourseButtonProps {
    courseId: string;
    courseTitle: string;
}

export default function DeleteCourseButton({
    courseId,
    courseTitle,
}: DeleteCourseButtonProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleDelete = () => {
        const confirmed = window.confirm(
            `⚠️ Are you sure you want to permanently delete "${courseTitle}"?\n\nThis will also delete ALL modules, lessons, and student enrollments. This action CANNOT be undone.`
        );
        if (!confirmed) return;

        startTransition(async () => {
            try {
                const result = await deleteLearningPath(courseId);
                if (result?.success) {
                    router.refresh();
                }
            } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : "Failed to delete course.";
                alert(`Error: ${msg}`);
            }
        });
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isPending}
            title={`Delete "${courseTitle}"`}
            className="btn btn-sm btn-danger ml-1 d-inline-flex align-items-center gap-1"
        >
            <Trash2 size={13} />
            {isPending ? "Deleting..." : "Delete"}
        </button>
    );
}
