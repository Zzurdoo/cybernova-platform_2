import React from "react";
import QuizForm from "@/components/admin/quizzes/QuizForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewQuizPage() {
  return (
    <div className="container-fluid min-h-screen bg-slate-50 text-slate-800 py-12 px-6">
      
      {/* ── Header ── */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
        <div>
          <Link href="/core-panel/quizzes" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-4 group text-sm font-bold">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Quizzes</span>
          </Link>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Create Universal Quiz</h1>
          <p className="text-slate-500 mt-2 text-lg italic">Build lessons, modules, or checkpoint assessments.</p>
        </div>
      </div>

      {/* ── Form Container ── */}
      <div className="max-w-4xl mx-auto">
        <QuizForm />
      </div>

    </div>
  );
}
