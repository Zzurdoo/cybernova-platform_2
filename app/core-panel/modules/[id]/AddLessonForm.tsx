"use client";

import React, { useState, useTransition } from "react";
import { createLesson } from "@/actions/admin";
import RichEditor from "@/components/ui/RichEditor";

interface Props {
  moduleId: string;
  nextOrder: number;
}

export default function AddLessonForm({ moduleId, nextOrder }: Props) {
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [lessonType, setLessonType] = useState("TEXT");
  const [content, setContent] = useState("");
  const [quizzes, setQuizzes] = useState<{ id: string, title: string }[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState("");

  // Fetch quizzes for linking
  React.useEffect(() => {
    fetch("/api/admin/quizzes")
      .then(res => res.json())
      .then(data => setQuizzes(data))
      .catch(err => console.error("Error fetching quizzes:", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    formData.append("moduleId", moduleId);
    formData.set("content", content);
    if (selectedQuizId) {
      formData.append("quizId", selectedQuizId);
    }

    startTransition(async () => {
      try {
        const result = await createLesson(formData);
        if (result.success) {
          (e.target as HTMLFormElement).reset();
          setLessonType("TEXT"); // Reset to default
          setContent("");
          setSelectedQuizId("");
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to create lesson.");
      }
    });
  };

  return (
    <div className="card shadow mb-4 border-0 rounded-2xl overflow-hidden bg-[#161E2E]">
      <div className="card-header py-4 bg-[#1C2636] border-b border-slate-800">
        <h6 className="m-0 font-bold text-cyan-400 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add New Lesson
        </h6>
      </div>
      <div className="card-body p-6">
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-xl mb-6 text-sm flex items-center gap-2 transition-all" role="alert">
             <span className="font-bold">Error:</span> {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Lesson Title *
            </label>
            <input
              type="text"
              name="title"
              className="w-full bg-[#0B0F1A] border-slate-700 text-white rounded-xl px-4 py-2.5 focus:border-cyan-500 transition-all font-medium"
              placeholder="e.g. Setting up the Environment"
              required
              disabled={isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Order *</label>
              <input
                type="number"
                name="order"
                className="w-full bg-[#0B0F1A] border-slate-700 text-white rounded-xl px-4 py-2.5 focus:border-cyan-500 transition-all"
                defaultValue={nextOrder}
                required
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Type *</label>
              <select
                name="type"
                className="w-full bg-[#0B0F1A] border-slate-700 text-white rounded-xl px-4 py-2.5 focus:border-cyan-500 transition-all"
                value={lessonType}
                onChange={(e) => setLessonType(e.target.value)}
                disabled={isPending}
              >
                <option value="TEXT">TEXT</option>
                <option value="VIDEO">VIDEO</option>
                <option value="LAB">LAB</option>
                <option value="QUIZ">QUIZ</option>
              </select>
            </div>
          </div>

          {lessonType === "VIDEO" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Video URL *
              </label>
              <input
                type="url"
                name="videoUrl"
                className="w-full bg-[#0B0F1A] border-slate-700 text-white rounded-xl px-4 py-2.5 focus:border-cyan-500 transition-all"
                placeholder="https://youtube.com/..."
                required={lessonType === "VIDEO"}
                disabled={isPending}
              />
            </div>
          )}

          {lessonType === "QUIZ" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Link Existing Quiz *
              </label>
              <select
                className="w-full bg-[#0B0F1A] border-slate-700 text-white rounded-xl px-4 py-2.5 focus:border-cyan-500 transition-all"
                value={selectedQuizId}
                onChange={(e) => setSelectedQuizId(e.target.value)}
                required={lessonType === "QUIZ"}
                disabled={isPending}
              >
                <option value="">-- Choose Quiz --</option>
                {quizzes.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Content / Instructions (Optional)
            </label>
            <div className="rounded-xl overflow-hidden border border-slate-800">
               <RichEditor
                value={content}
                onChange={setContent}
                disabled={isPending}
                placeholder="Write lesson text or Markdown here..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-6 flex items-center justify-center gap-2"
            disabled={isPending}
          >
            {isPending ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <><Save className="w-4 h-4" /> Save Lesson</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

// Add these imports at the top
import { Save, Plus } from "lucide-react";
