"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import RichEditor from "@/components/ui/RichEditor";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { updateLearningPath } from "@/actions/admin";
import { learningPathSchema } from "@/lib/validations/content";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

type LearningPathFormValues = z.infer<typeof learningPathSchema>;

interface EditCourseFormProps {
    initialData: {
        id: string;
        title: string;
        slug: string;
        level: string;
        description: string | null;
        image: string | null;
        published: boolean;
    };
}

export default function EditCourseForm({ initialData }: EditCourseFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const {
        register,
        handleSubmit,
        watch,
        control,
        formState: { errors, isSubmitting },
    } = useForm<LearningPathFormValues>({
        resolver: zodResolver(learningPathSchema),
        defaultValues: {
            title: initialData.title,
            slug: initialData.slug,
            level: initialData.level as any,
            description: initialData.description || "",
            image: initialData.image || "",
            published: initialData.published,
            requestId: crypto.randomUUID(), // For schema compliance, though less strict on updates
        },
    });

    const onSubmit = async (data: LearningPathFormValues) => {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (typeof value === "boolean") {
                formData.append(key, value ? "true" : "false");
            } else if (value !== undefined && value !== null) {
                formData.append(key, value.toString());
            }
        });

        startTransition(async () => {
            try {
                const result = await updateLearningPath(initialData.id, formData);
                if (result.success) {
                    toast.success("Course updated successfully!");
                    setTimeout(() => router.push("/core-panel/courses"), 1200);
                }
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : "Failed to update course.";
                toast.error(message);
            }
        });
    };

    const isWorking = isPending || isSubmitting;
    const publishedState = watch("published");

    return (
        <div className="min-h-screen bg-[#0B0F1A] p-6 md:p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Edit Course</h1>
                    <p className="text-slate-400 text-sm mt-0.5">Modify learning path settings</p>
                </div>
                <Link href="/core-panel/courses"
                    className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg hover:bg-slate-700 border border-slate-700 transition-all">
                    ← Back to Courses
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Card */}
                <div className="lg:col-span-2 bg-[#161E2E] rounded-2xl border border-slate-800 p-6">
                    <h2 className="text-base font-semibold text-white mb-5">Course Details</h2>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <input type="hidden" {...register("requestId")} />

                        {/* Title & Slug Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-1.5">
                                    Course Title <span className="text-red-400">*</span>
                                </label>
                                <input
                                    id="title" type="text"
                                    {...register("title")}
                                    disabled={isWorking}
                                    className="w-full px-4 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 disabled:opacity-60 transition-colors"
                                />
                                {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="slug" className="block text-sm font-medium text-slate-300 mb-1.5">
                                    URL Slug <span className="text-red-400">*</span>
                                </label>
                                <input
                                    id="slug" type="text"
                                    {...register("slug")}
                                    disabled={isWorking}
                                    className="w-full px-4 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-cyan-400 text-sm font-mono placeholder-slate-600 focus:outline-none focus:border-cyan-500 disabled:opacity-60 transition-colors"
                                />
                                {errors.slug && <p className="text-red-400 text-xs mt-1">{errors.slug.message}</p>}
                            </div>
                        </div>

                        {/* Level & Image Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="level" className="block text-sm font-medium text-slate-300 mb-1.5">
                                    Difficulty Level
                                </label>
                                <select
                                    id="level"
                                    {...register("level")}
                                    disabled={isWorking}
                                    className="w-full px-4 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500 disabled:opacity-60 transition-colors"
                                >
                                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                                </select>
                                {errors.level && <p className="text-red-400 text-xs mt-1">{errors.level.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="image" className="block text-sm font-medium text-slate-300 mb-1.5">
                                    Cover Image URL
                                </label>
                                <input
                                    id="image" type="url"
                                    {...register("image")}
                                    disabled={isWorking}
                                    className="w-full px-4 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 disabled:opacity-60 transition-colors"
                                />
                                {errors.image && <p className="text-red-400 text-xs mt-1">{errors.image.message}</p>}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1.5">
                                Description
                            </label>
                            <Controller
                                control={control}
                                name="description"
                                render={({ field }) => (
                                    <RichEditor
                                        value={field.value || ""}
                                        onChange={field.onChange}
                                        disabled={isWorking}
                                        placeholder="Course description..."
                                    />
                                )}
                            />
                            {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
                        </div>

                        {/* Published Toggle */}
                        <div className="flex items-center justify-between p-4 bg-[#0B0F1A] border border-slate-700 rounded-lg">
                            <div>
                                <span className="block text-sm font-medium text-slate-200">Public Visibility</span>
                                <span className="block text-xs text-slate-500 mt-0.5">
                                    {publishedState ? "Students can see and enroll in this course." : "Hidden from catalog. Draft mode only."}
                                </span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    {...register("published")}
                                    disabled={isWorking}
                                />
                                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-cyan-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                                <span className="ml-3 text-sm font-medium text-white">
                                    {publishedState ? "Published" : "Draft"}
                                </span>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4 border-t border-slate-800">
                            <button
                                type="submit"
                                disabled={isWorking}
                                className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-2"
                            >
                                {isWorking && (
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                )}
                                {isWorking ? "Saving Updates..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Info Panel */}
                <div className="bg-[#161E2E] rounded-2xl border border-slate-800 p-5 h-fit">
                    <h3 className="text-sm font-semibold text-white mb-3">ℹ️ Action Workflow</h3>
                    <ul className="space-y-3 text-xs text-slate-400">
                        <li className="flex gap-2">
                            <span className="text-cyan-400 mt-0.5">✓</span>
                            <span><strong>Pre-filled Data:</strong> Initial DB state is passed securely from the Server Component wrapper.</span>
                        </li>
                        <li className="flex gap-2">
                            <span className="text-cyan-400 mt-0.5">✓</span>
                            <span><strong>Server Verification:</strong> Submits to <code className="text-cyan-200 bg-cyan-900/30 px-1 rounded">updateLearningPath</code> Action.</span>
                        </li>
                        <li className="flex gap-2">
                            <span className="text-cyan-400 mt-0.5">✓</span>
                            <span><strong>Atomic Writes:</strong> Uses <code className="text-cyan-200 bg-cyan-900/30 px-1 rounded">prisma.$transaction</code> to log both previous state and new stat inside the AuditLog.</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
