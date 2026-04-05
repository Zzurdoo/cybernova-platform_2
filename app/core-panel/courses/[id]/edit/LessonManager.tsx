"use client";

import React, { useState, useTransition } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import RichEditor from "@/components/ui/RichEditor";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { createLesson, updateLesson } from "@/actions/lesson";
import { lessonSchema } from "@/lib/validations/content";

type LessonFormValues = z.infer<typeof lessonSchema>;

export interface LessonItem {
    id: string;
    title: string;
    type: string;
    order: number;
    content: string | null;
    videoUrl: string | null;
    labFileUrl: string | null;
}

interface LessonManagerProps {
    moduleId: string;
    initialLessons: LessonItem[];
}

export default function LessonManager({ moduleId, initialLessons }: LessonManagerProps) {
    const [lessons, setLessons] = useState<LessonItem[]>(initialLessons);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isSubmitting },
    } = useForm<LessonFormValues>({
        resolver: zodResolver(lessonSchema),
        defaultValues: {
            title: "",
            moduleId,
            order: lessons.length > 0 ? Math.max(...lessons.map((l) => l.order)) + 1 : 1,
            type: "TEXT",
            content: "",
            videoUrl: "",
            labFileUrl: "",
            requestId: crypto.randomUUID(),
        },
    });

    const selectedType = useWatch({ control, name: "type" });

    const openCreateModal = () => {
        setEditingLessonId(null);
        reset({
            title: "",
            moduleId,
            order: lessons.length > 0 ? Math.max(...lessons.map((l) => l.order)) + 1 : 1,
            type: "TEXT",
            content: "",
            videoUrl: "",
            labFileUrl: "",
            requestId: crypto.randomUUID(),
        });
        setIsModalOpen(true);
    };

    const openEditModal = (lesson: LessonItem) => {
        setEditingLessonId(lesson.id);
        reset({
            title: lesson.title,
            moduleId: moduleId,
            order: lesson.order,
            type: lesson.type as "TEXT" | "VIDEO" | "LAB" | "QUIZ",
            content: lesson.content || "",
            videoUrl: lesson.videoUrl || "",
            labFileUrl: lesson.labFileUrl || "",
            requestId: crypto.randomUUID(),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setTimeout(() => setEditingLessonId(null), 300); // Wait for transition
    };

    const onSubmit = async (data: LessonFormValues) => {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value.toString());
            }
        });

        startTransition(async () => {
            try {
                if (editingLessonId) {
                    const result = await updateLesson(editingLessonId, formData);
                    if (result.success && result.data) {
                        toast.success("Lesson updated successfully!");
                        setLessons((prev) =>
                            prev.map((l) => (l.id === editingLessonId ? { ...result.data, content: result.data.content, labFileUrl: (result.data as any).labFileUrl, videoUrl: result.data.videoUrl } as LessonItem : l))
                        );
                        closeModal();
                    }
                } else {
                    const result = await createLesson(formData);
                    if (result.success && result.data) {
                        toast.success("Lesson created successfully!");
                        setLessons((prev) => [...prev, result.data as unknown as LessonItem]);
                        closeModal();
                    }
                }
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : "Action failed.";
                toast.error(message);
            }
        });
    };

    const isWorking = isPending || isSubmitting;

    return (
        <div className="mt-4 bg-[#0B0F1A] rounded-xl border border-slate-800/50 p-4">
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold text-slate-300">Lessons & Labs</h4>
                <button
                    onClick={openCreateModal}
                    disabled={isWorking}
                    className="px-3 py-1.5 bg-slate-800 text-cyan-400 text-xs font-semibold rounded-lg hover:bg-slate-700 transition-colors border border-slate-700"
                >
                    + Add Lesson
                </button>
            </div>

            {lessons.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs italic">
                    No lessons inside this module yet.
                </div>
            ) : (
                <div className="space-y-2">
                    {lessons
                        .sort((a, b) => a.order - b.order)
                        .map((lesson) => (
                            <div
                                key={lesson.id}
                                className="flex items-center justify-between p-3 bg-[#161E2E] border border-slate-700/50 rounded-lg group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="text-xs font-medium text-slate-500 w-4 text-right">
                                        {lesson.order}.
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                                                {lesson.type}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => openEditModal(lesson)}
                                    disabled={isWorking}
                                    className="px-3 py-1.5 text-xs text-slate-300 hover:text-cyan-400 bg-slate-800/50 hover:bg-slate-800 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                >
                                    Edit
                                </button>
                            </div>
                        ))}
                </div>
            )}

            {/* Modal / Dialog for Create/Edit Lesson */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={!isWorking ? closeModal : undefined}
                    ></div>

                    <div className="relative bg-[#0B0F1A] border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
                        <h3 className="text-xl font-bold text-white mb-6">
                            {editingLessonId ? "Edit Lesson / Lab" : "Create New Lesson / Lab"}
                        </h3>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                            <input type="hidden" {...register("moduleId")} />
                            <input type="hidden" {...register("requestId")} />

                            <div className="grid grid-cols-4 gap-4">
                                <div className="col-span-3">
                                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                        Lesson Title <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        {...register("title")}
                                        disabled={isWorking}
                                        className="w-full px-4 py-2 bg-[#161E2E] border border-slate-700 rounded-lg text-white text-sm focus:border-cyan-500 transition-colors"
                                    />
                                    {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                                </div>

                                <div className="col-span-1">
                                    <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                        Order <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        {...register("order", { valueAsNumber: true })}
                                        disabled={isWorking}
                                        className="w-full px-4 py-2 bg-[#161E2E] border border-slate-700 rounded-lg text-white text-sm focus:border-cyan-500 transition-colors"
                                    />
                                    {errors.order && <p className="text-red-400 text-xs mt-1">{errors.order.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                    Lesson Type <span className="text-red-400">*</span>
                                </label>
                                <select
                                    {...register("type")}
                                    disabled={isWorking}
                                    className="w-full px-4 py-2 bg-[#161E2E] border border-slate-700 rounded-lg text-white text-sm focus:border-cyan-500 transition-colors"
                                >
                                    <option value="TEXT">Article / Text-Based Lesson</option>
                                    <option value="VIDEO">Video Lecture</option>
                                    <option value="LAB">Interactive Lab (.unl / .pkt)</option>
                                    <option value="QUIZ">Quiz / Assessment</option>
                                </select>
                                {errors.type && <p className="text-red-400 text-xs mt-1">{errors.type.message}</p>}
                            </div>

                            {/* Dynamic Fields Based on Polymorphic Type Selection */}
                            <div className="p-4 bg-[#161E2E] border border-slate-700/50 rounded-xl space-y-4">

                                {(selectedType === "TEXT" || selectedType === "LAB") && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                            {selectedType === "LAB" ? "Lab Instructions / Topology Setup" : "Lesson Content (Rich Text)"} <span className="text-red-400">*</span>
                                        </label>
                                        <p className="text-xs text-slate-400 mb-2">HTML content is rigorously sanitized by DOMPurify.</p>
                                        <Controller
                                            control={control}
                                            name="content"
                                            render={({ field }) => (
                                                <RichEditor
                                                    value={field.value || ""}
                                                    onChange={field.onChange}
                                                    disabled={isWorking}
                                                    placeholder={selectedType === "LAB" ? "Explain the IP schema and passwords for the lab devices..." : "Start writing lesson content..."}
                                                />
                                            )}
                                        />
                                        {errors.content && <p className="text-red-400 text-xs mt-1">{errors.content.message}</p>}
                                    </div>
                                )}

                                {(selectedType === "VIDEO" || selectedType === "LAB" || selectedType === "QUIZ") && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                            Video Lecture URL {selectedType === "VIDEO" && <span className="text-red-400">*</span>}
                                        </label>
                                        <input
                                            type="url"
                                            {...register("videoUrl")}
                                            disabled={isWorking}
                                            placeholder="https://vimeo.com/... or https://youtube.com/..."
                                            className="w-full px-4 py-2 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm focus:border-cyan-500 transition-colors"
                                        />
                                        {errors.videoUrl && <p className="text-red-400 text-xs mt-1">{errors.videoUrl.message}</p>}
                                    </div>
                                )}

                                {selectedType === "LAB" && (
                                    <div>
                                        <label className="block text-sm font-medium text-cyan-400 mb-1.5">
                                            Lab Download File URL (.unl, .pkt, .zip) <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            type="url"
                                            {...register("labFileUrl")}
                                            disabled={isWorking}
                                            placeholder="https://s3.amazonaws.com/.../lab-topology.unl"
                                            className="w-full px-4 py-2 bg-[#0B0F1A] border border-cyan-500/50 focus:border-cyan-500 rounded-lg text-white text-sm transition-colors shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                                        />
                                        {errors.labFileUrl && <p className="text-red-400 text-xs mt-1">{errors.labFileUrl.message}</p>}
                                    </div>
                                )}

                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={isWorking}
                                    className="px-4 py-2 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isWorking}
                                    className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm flex items-center gap-2"
                                >
                                    {isWorking && (
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                    )}
                                    {isWorking ? "Saving..." : "Create Lesson"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
