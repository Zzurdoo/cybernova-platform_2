"use client";

import React, { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, Save, MoveUp, MoveDown, BookOpen, Layers, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

// ─── Zod Schema ──────────────────────────────────────────────────────────────
const quizSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["LESSON", "MODULE", "CHECKPOINT"]),
  passingScore: z.coerce.number().min(0).max(100).default(70),
  orderIndex: z.coerce.number().default(0),
  learningPathId: z.string().optional(),
  moduleId: z.string().optional(),
  lessonId: z.string().optional(),
  prerequisiteModuleIds: z.array(z.string()).default([]),
  questions: z.array(z.object({
    text: z.string().min(5, "Question text is too short"),
    explanation: z.string().optional(),
    points: z.coerce.number().default(10),
    answers: z.array(z.object({
      text: z.string(),
      isCorrect: z.boolean(),
    })).min(2, "At least 2 answers required"),
  })).min(1, "At least 1 question is required"),
});

type QuizFormValues = z.infer<typeof quizSchema>;

interface HierarchyItem {
  id: string;
  title: string;
  modules: {
    id: string;
    title: string;
    order: number;
    lessons: {
      id: string;
      title: string;
    }[];
  }[];
}

export default function QuizForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const [hierarchy, setHierarchy] = useState<HierarchyItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Form Initialization
  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<QuizFormValues>({
    defaultValues: initialData || {
      type: "MODULE",
      passingScore: 70,
      orderIndex: 0,
      questions: [{ 
        text: "", 
        answers: [
          { text: "", isCorrect: true }, 
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
          { text: "", isCorrect: false }
        ] 
      }],
    },
  });

  const { fields: questionFields, append: appendQuestion, remove: removeQuestion } = useFieldArray({
    control,
    name: "questions",
  });

  const quizType = watch("type");
  const selectedPathId = watch("learningPathId");
  const selectedModuleId = watch("moduleId");

  // Fetch Hierarchy
  useEffect(() => {
    console.log("[QUIZ_FORM_MOUNTED]");
    fetch("/api/admin/content-hierarchy")
      .then(res => res.json())
      .then(data => {
        setHierarchy(Array.isArray(data) ? data : []);
      })
      .catch(err => {
        console.error("Hierarchy Load Error:", err);
      });
  }, []);

  const handleManualSubmit = async () => {
    const rawData = control._formValues; 
    const data = rawData as any;

    // Perform manual validation 
    if (!data.title || data.title.length < 3) {
      alert("Error: Title is required (min 3 characters).");
      return;
    }
    if (!data.learningPathId || data.learningPathId === "") {
      alert("Error: No Course selected. Please select a Learning Path.");
      return;
    }
    if (data.type === "MODULE" && (!data.moduleId || data.moduleId === "")) {
      alert("Error: No Module selected.");
      return;
    }
    if (data.type === "LESSON" && (!data.moduleId || !data.lessonId || data.moduleId === "" || data.lessonId === "")) {
      alert("Error: You must select both a Module and a Lesson.");
      return;
    }
    if (!data.questions || data.questions.length === 0) {
      alert("Error: You must add at least one question.");
      return;
    }

    onSubmit(data);
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const cleanedData = {
        ...data,
        type: data.type,
        passingScore: Number(data.passingScore) || 70,
        orderIndex: Number(data.orderIndex) || 0,
        // STRICT ID SANITIZATION (Solves Prisma error de1ca779)
        lessonId: data.type === "LESSON" ? data.lessonId : null,
        moduleId: data.type === "MODULE" ? data.moduleId : null,
        learningPathId: data.learningPathId || null,
        questions: (data.questions || []).map((q: any) => ({
          text: q.text,
          explanation: q.explanation || null,
          points: Number(q.points) || 10,
          answers: (q.answers || [])
            .filter((a: any) => a.text && a.text.trim() !== "")
            .map((a: any) => ({
              text: a.text,
              isCorrect: a.isCorrect === true || a.isCorrect === "true" || a.isCorrect === "on"
            })),
        })),
      };

      const url = initialData ? `/api/admin/quizzes/${initialData.id}` : "/api/admin/quizzes";
      const method = initialData ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanedData),
      });

      if (res.ok) {
        alert("Quiz Successfully Saved!");
        router.push("/core-panel/quizzes");
        setTimeout(() => { router.refresh(); }, 500);
      } else {
        const err = await res.json();
        alert(`Server Error: ${err.message || err.error || "Internal Error"}`);
      }
    } catch (err) {
      console.error("[QUIZ_SUBMIT_ERROR]", err);
      alert("Connection Error: Could not save the quiz.");
    } finally {
      setLoading(false);
    }
  };

  const selectedPath = hierarchy.find(p => p.id === selectedPathId);
  const selectedModule = selectedPath?.modules.find(m => m.id === selectedModuleId);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-8 pb-20">
      
      {/* ── Section 1: Basic Info ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" /> General Information
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Quiz Title</label>
            <input 
              {...register("title")} 
              className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500 transition-all"
              placeholder="e.g. DNS Fundamentals Assessment"
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Placement Mode</label>
            <select 
              {...register("type")}
              className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
            >
              <option value="LESSON">Inside Lesson (Topic Specific)</option>
              <option value="MODULE">End of Module (Module Review)</option>
              <option value="CHECKPOINT">Course Checkpoint (Path Assessment)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Passing Score (%)</label>
            <input 
              type="number"
              {...register("passingScore")} 
              className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
              placeholder="70"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Manual Sorting (Order Index)</label>
            <div className="flex items-center gap-3">
              <input 
                type="number"
                {...register("orderIndex")} 
                className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
                placeholder="0"
              />
              <div className="text-[10px] text-slate-400 bg-slate-100 p-2 rounded-lg leading-tight w-40">
                Determines position relative to other content (Lower = First).
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 2: Hierarchy Placement ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-600" /> Assessment Hierarchy
            </h2>
            <div className="text-[10px] bg-purple-50 text-purple-600 px-3 py-1 rounded-full font-bold uppercase tracking-tighter">
                Precise Positioning Active
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Path Selection */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 underline decoration-blue-200 decoration-2">1. Target Learning Path</label>
            <select 
              {...register("learningPathId")}
              className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500 border-2 border-blue-100"
            >
              <option value="">Select Path...</option>
              {hierarchy.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>

          {/* CHECKPOINT POSITIONING */}
          {quizType === "CHECKPOINT" && (
            <div className="space-y-2 animate-in slide-in-from-right-4 duration-300">
                <label className="text-sm font-bold text-slate-600 underline decoration-purple-200 decoration-2">2. Syllabus Position (Cisco Style)</label>
                <select 
                onChange={(e) => {
                    const val = e.target.value;
                    if (val === "start") setValue("orderIndex", 0);
                    else if (val === "end") setValue("orderIndex", 9999);
                    else {
                        const order = Number(val);
                        setValue("orderIndex", order + 0.5); // Insert after that module
                    }
                }}
                className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-3 focus:border-purple-500 font-medium"
                >
                    <option value="start">At the very beginning</option>
                    {selectedPath?.modules.map(m => (
                        <option key={m.id} value={m.order}>After: {m.title} (Module {m.order})</option>
                    ))}
                    <option value="end">At the very end (Capstone)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1 font-medium italic">
                    Determines where the Checkpoint Card appears in the Course Sidebar.
                </p>
            </div>
          )}

          {/* MODULE Selection */}
          {quizType === "MODULE" && (
            <div className="space-y-2 animate-in slide-in-from-right-4 duration-300">
              <label className="text-sm font-bold text-slate-600">2. Target Module (Final Item)</label>
              <select 
                {...register("moduleId")}
                className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
              >
                <option value="">Select Module...</option>
                {selectedPath?.modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
          )}

          {/* LESSON Selection */}
          {quizType === "LESSON" && (
            <>
                <div className="space-y-2 animate-in slide-in-from-right-4 duration-300">
                <label className="text-sm font-bold text-slate-600">2. Source Module</label>
                <select 
                    {...register("moduleId")}
                    className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
                >
                    <option value="">Select Module...</option>
                    {selectedPath?.modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                </select>
                </div>
                <div className="space-y-2 animate-in slide-in-from-right-4 duration-300">
                <label className="text-sm font-bold text-slate-600">3. Target Lesson (Bottom of Content)</label>
                <select 
                    {...register("lessonId")}
                    className="w-full bg-slate-50 border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
                >
                    <option value="">Select Topic...</option>
                    {selectedModule?.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                </select>
                </div>
            </>
          )}
        </div>

        {/* Checkpoint Specific: Prerequisites */}
        {quizType === "CHECKPOINT" && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <label className="text-sm font-bold text-slate-600 mb-4 block underline">Checkpoint Prerequisites (Unlock Modules)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedPath?.modules.map(m => (
                <label key={m.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:border-blue-200">
                  <input 
                    type="checkbox"
                    value={m.id}
                    onChange={(e) => {
                      const current = watch("prerequisiteModuleIds") || [];
                      if (e.target.checked) {
                        setValue("prerequisiteModuleIds", [...current, m.id]);
                      } else {
                        setValue("prerequisiteModuleIds", current.filter(id => id !== m.id));
                      }
                    }}
                    checked={(watch("prerequisiteModuleIds") || []).includes(m.id)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  />
                  <span className="text-sm text-slate-700 font-medium">{m.title}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Section 3: Questions ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-green-600" /> Question Bank
          </h2>
          <button 
            type="button"
            onClick={() => appendQuestion({ 
              text: "", 
              points: 10, 
              answers: [
                { text: "", isCorrect: true }, 
                { text: "", isCorrect: false },
                { text: "", isCorrect: false },
                { text: "", isCorrect: false }
              ] 
            })}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Question
          </button>
        </div>

        <div className="space-y-6">
          {questionFields.map((field, qIndex) => (
            <div key={field.id} className="relative p-6 bg-slate-50 rounded-2xl border border-slate-200 group transition-all hover:border-blue-200">
              <div className="absolute top-4 right-4 translate-x-2">
                <button type="button" onClick={() => removeQuestion(qIndex)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="md:col-span-3 space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Question {qIndex + 1}</label>
                  <input 
                    {...register(`questions.${qIndex}.text` as const)} 
                    className="w-full bg-white border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:border-blue-500"
                    placeholder="e.g. What is the default port for HTTPS?"
                  />
                  {errors.questions?.[qIndex]?.text && (
                    <p className="text-xs text-red-600 font-bold">{errors.questions[qIndex].text.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Points</label>
                  <input 
                    type="number"
                    {...register(`questions.${qIndex}.points` as const)} 
                    className="w-full bg-white border-slate-200 text-slate-900 rounded-xl px-4 py-2.5"
                  />
                </div>
              </div>

              {/* Answers */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase">Options</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map((aIndex) => (
                    <div key={aIndex} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 has-[:checked]:border-blue-200 has-[:checked]:bg-blue-50/30 transition-all">
                      <input 
                        type="radio"
                        {...register(`questions.${qIndex}.answers.${aIndex}.isCorrect` as const)}
                        onChange={() => {
                          [0,1,2,3].forEach(idx => {
                             setValue(`questions.${qIndex}.answers.${idx}.isCorrect`, idx === aIndex);
                          });
                        }}
                        checked={!!watch(`questions.${qIndex}.answers.${aIndex}.isCorrect`)}
                        className="w-4 h-4 text-blue-600 transition-all"
                      />
                      <input 
                        {...register(`questions.${qIndex}.answers.${aIndex}.text` as const)}
                        className="flex-1 bg-transparent border-none text-slate-800 text-sm focus:ring-0 placeholder:text-slate-300"
                        placeholder={`Option ${aIndex + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Explanation (Optional)</label>
                <textarea 
                  {...register(`questions.${qIndex}.explanation` as const)} 
                  className="w-full bg-white border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 text-sm resize-none h-16 focus:border-blue-500"
                  placeholder="Explain why the correct answer is correct..."
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer / Submit Button */}
      <div className="mt-12 flex justify-end">
        <button 
          type="button"
          onClick={() => {
            console.log("BUTTON_CLICKED");
            handleManualSubmit();
          }}
          disabled={loading}
          className="flex items-center gap-3 px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-600/20 transition-all transform hover:scale-[1.02]"
        >
          {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-6 h-6" />}
          {initialData ? "Update Universal Quiz" : "Create Universal Quiz"}
        </button>
      </div>

    </form>
  );
}
