"use client";

import React, { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import RichEditor from "@/components/ui/RichEditor";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { createModule, updateModule } from "@/actions/module";
import { moduleSchema } from "@/lib/validations/content";

import LessonManager, { LessonItem } from "./LessonManager";

type ModuleFormValues = z.infer<typeof moduleSchema>;

interface ModuleItem {
    id: string;
    title: string;
    description: string | null;
    order: number;
    lessons: LessonItem[];
}

interface ModuleManagerProps {
    learningPathId: string;
    initialModules: ModuleItem[];
}

export default function ModuleManager({ learningPathId, initialModules }: ModuleManagerProps) {
    const [modules, setModules] = useState<ModuleItem[]>(initialModules);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ModuleFormValues>({
        resolver: zodResolver(moduleSchema),
        defaultValues: {
            title: "",
            description: "",
            learningPathId,
            order: modules.length > 0 ? Math.max(...modules.map((m) => m.order)) + 1 : 1,
            requestId: crypto.randomUUID(),
        },
    });

    const openCreateModal = () => {
        setEditingModuleId(null);
        reset({
            title: "",
            description: "",
            learningPathId,
            order: modules.length > 0 ? Math.max(...modules.map((m) => m.order)) + 1 : 1,
            requestId: crypto.randomUUID(),
        });
        setIsModalOpen(true);
    };

    const openEditModal = (mod: ModuleItem) => {
        setEditingModuleId(mod.id);
        reset({
            title: mod.title,
            description: mod.description || "",
            learningPathId,
            order: mod.order,
            requestId: crypto.randomUUID(),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingModuleId(null);
    };

    const onSubmit = async (data: ModuleFormValues) => {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value.toString());
            }
        });

        startTransition(async () => {
            try {
                if (editingModuleId) {
                    const result = await updateModule(editingModuleId, formData);
                    if (result.success && result.data) {
                        toast.success("Module updated successfully!");
                        setModules((prev) =>
                            prev.map((m) => (m.id === editingModuleId ? { ...result.data, lessons: m.lessons } as ModuleItem : m))
                        );
                        closeModal();
                    }
                } else {
                    const result = await createModule(formData);
                    if (result.success && result.data) {
                        toast.success("Module created successfully!");
                        setModules((prev) => [...prev, { ...result.data, lessons: [] } as ModuleItem]);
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
        <div className="mt-8 bg-[#161E2E] rounded-2xl border border-slate-800 p-6 overflow-hidden relative">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-white">Course Modules</h2>
                    <p className="text-sm text-slate-400 mt-1">Manage the curriculum structure</p>
                </div>
                <button
                    onClick={openCreateModal}
                    disabled={isWorking}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20"
                >
                    + Add Module
                </button>
            </div>

            {modules.length === 0 ? (
                <div className="text-center py-12 bg-[#0B0F1A] rounded-xl border border-slate-800/50">
                    <p className="text-slate-400 text-sm">No modules have been added yet.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {modules
                        .sort((a, b) => a.order - b.order)
                        .map((mod) => (
                            <div key={mod.id} className="bg-[#0B0F1A] border border-slate-700/50 rounded-xl overflow-hidden hover:border-slate-600 transition-colors group">
                                <div className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300 text-sm font-semibold border border-slate-700">
                                            {mod.order}
                                        </div>
                                        <div>
                                            <h3 className="text-white font-medium">{mod.title}</h3>
                                            {mod.description && (
                                                <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                                                    {mod.description.replace(/<[^>]*>?/gm, "").substring(0, 80)}...
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => openEditModal(mod)}
                                        disabled={isWorking}
                                        className="px-3 py-1.5 text-xs text-slate-300 hover:text-cyan-400 bg-slate-800/50 hover:bg-slate-800 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    >
                                        Edit
                                    </button>
                                </div>
                                {/* Render LessonManager for this Module */}
                                <div className="pl-6 border-l-2 border-slate-800/50 mt-2 mx-4 mb-4">
                                    <LessonManager moduleId={mod.id} initialLessons={mod.lessons} />
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {/* Modal / Dialog for Create/Edit */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={!isWorking ? closeModal : undefined}
                        ></div>

                        {/* Modal Content */}
                        <div className="relative bg-[#0B0F1A] border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-white mb-1">
                                {editingModuleId ? "Edit Module" : "Create New Module"}
                            </h3>
                            <p className="text-xs text-slate-400 mb-6">
                                All text is strictly sanitized via DOMPurify before rendering.
                            </p>

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                <input type="hidden" {...register("learningPathId")} />
                                <input type="hidden" {...register("requestId")} />

                                <div className="grid grid-cols-4 gap-4">
                                    <div className="col-span-3">
                                        <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-1.5">
                                            Module Title <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            id="title" type="text"
                                            {...register("title")}
                                            disabled={isWorking}
                                            className="w-full px-4 py-2 bg-[#161E2E] border border-slate-700 rounded-lg text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                                        />
                                        {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                                    </div>

                                    <div className="col-span-1">
                                        <label htmlFor="order" className="block text-sm font-medium text-slate-300 mb-1.5">
                                            Order <span className="text-red-400">*</span>
                                        </label>
                                        <input
                                            id="order" type="number"
                                            {...register("order", { valueAsNumber: true })}
                                            disabled={isWorking}
                                            className="w-full px-4 py-2 bg-[#161E2E] border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                                        />
                                        {errors.order && <p className="text-red-400 text-xs mt-1">{errors.order.message}</p>}
                                    </div>
                                </div>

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
                                                placeholder="Module objectives and topics covered..."
                                            />
                                        )}
                                    />
                                    {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={isWorking}
                                        className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isWorking}
                                        className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-all disabled:opacity-50 text-sm flex items-center gap-2"
                                    >
                                        {isWorking && (
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                        )}
                                        {isWorking ? "Saving..." : (editingModuleId ? "Update Module" : "Create Module")}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
