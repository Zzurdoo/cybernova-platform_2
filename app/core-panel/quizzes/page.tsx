import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, HelpCircle, Book, Layers, ShieldCheck, Trash2, Edit3, Search } from "lucide-react";

import DeleteQuizButton from "@/components/admin/quizzes/DeleteQuizButton";

export const dynamic = "force-dynamic";

export default async function QuizzesListPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const currentPage = Number(searchParams?.page) || 1;
  const pageSize = 15;
  const skip = (currentPage - 1) * pageSize;

  const [quizzes, totalCount] = await Promise.all([
    prisma.quiz.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        lesson: { select: { title: true } },
        module: { 
          select: { 
            title: true, 
            learningPath: { select: { title: true } } 
          } 
        },
        learningPath: { select: { title: true } },
        _count: { select: { questions: true } },
      },
    }),
    prisma.quiz.count(),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const getQuizTypeLabel = (type: string) => {
    switch (type) {
      case "LESSON": return { label: "Lesson", color: "bg-blue-50 text-blue-600 border-blue-200", icon: <Book className="w-3 h-3" /> };
      case "MODULE": return { label: "Module", color: "bg-purple-50 text-purple-600 border-purple-200", icon: <Layers className="w-3 h-3" /> };
      case "CHECKPOINT": return { label: "Checkpoint", color: "bg-emerald-50 text-emerald-600 border-emerald-200", icon: <ShieldCheck className="w-3 h-3" /> };
      default: return { label: "General", color: "bg-slate-50 text-slate-600 border-slate-200", icon: <HelpCircle className="w-3 h-3" /> };
    }
  };

  return (
    <div className="container-fluid min-h-screen bg-slate-50 text-slate-800 py-12 px-6">
      
      {/* ── Page Heading ── */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Universal Quiz Management</h1>
          <p className="text-slate-500 mt-2 text-lg">Manage all assessments across courses, modules, and lessons.</p>
        </div>
        <Link
          href="/core-panel/quizzes/new"
          className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-xl transition-all border border-slate-200 shadow-sm"
        >
          <Plus className="w-5 h-5 text-blue-600" /> Create New Assessment
        </Link>
      </div>

      {/* ── Table Container ── */}
      <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
          <h6 className="m-0 font-bold text-slate-900 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" /> All Active Quizzes
          </h6>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-widest">{totalCount} Total Entries</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
                <th className="px-6 py-5">Assessment Title</th>
                <th className="px-6 py-5">Type / Level</th>
                <th className="px-6 py-5">Association</th>
                <th className="px-6 py-5">Questions</th>
                <th className="px-6 py-5">Last Updated</th>
                <th className="px-6 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50">
              {quizzes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">
                    <HelpCircle className="w-12 h-12 mx-auto mb-4 opacity-10" />
                    No quizzes found. Start by creating a new one.
                  </td>
                </tr>
              ) : (
                quizzes.map((quiz) => {
                  const typeInfo = getQuizTypeLabel(quiz.type);
                  return (
                    <tr key={quiz.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <span className="text-slate-900 font-bold block">{quiz.title}</span>
                        {quiz.description && <span className="text-xs text-slate-500 line-clamp-1">{quiz.description}</span>}
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors ${typeInfo.color}`}>
                          {typeInfo.icon}
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col text-sm">
                          {quiz.type === "LESSON" && (
                            <span className="text-blue-600 font-medium">Lesson: {quiz.lesson?.title}</span>
                          )}
                          {quiz.type === "MODULE" && (
                            <span className="text-purple-600 font-medium">Module: {quiz.module?.title}</span>
                          )}
                          {quiz.type === "CHECKPOINT" && (
                            <span className="text-emerald-600 font-medium">Course: {quiz.learningPath?.title}</span>
                          )}
                          <span className="text-xs text-slate-400 italic mt-0.5">
                            {quiz.module?.learningPath?.title || quiz.learningPath?.title || "Standalone"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-slate-600 font-mono">{quiz._count.questions} items</span>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-500">
                        {quiz.updatedAt.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link 
                            href={`/core-panel/quizzes/${quiz.id}/edit`}
                            className="p-2 bg-white text-slate-400 hover:text-blue-600 rounded-lg transition-colors border border-slate-200 hover:border-blue-200"
                            title="Edit Quiz"
                          >
                             <Edit3 className="w-4 h-4" />
                          </Link>
                          <DeleteQuizButton quizId={quiz.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-center">
            <div className="flex gap-2">
              <Link
                href={`/core-panel/quizzes?page=${currentPage - 1}`}
                className={`flex items-center justify-center px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold ${currentPage === 1 ? "pointer-events-none opacity-50" : "text-slate-700 hover:bg-slate-50"}`}
              >
                Previous
              </Link>
              {[...Array(totalPages)].map((_, i) => (
                <Link
                  key={i}
                  href={`/core-panel/quizzes?page=${i + 1}`}
                  className={`flex items-center justify-center w-10 h-10 rounded-lg text-sm font-bold border ${currentPage === i + 1 ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"}`}
                >
                  {i + 1}
                </Link>
              ))}
              <Link
                href={`/core-panel/quizzes?page=${currentPage + 1}`}
                className={`flex items-center justify-center px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold ${currentPage === totalPages ? "pointer-events-none opacity-50" : "text-slate-700 hover:bg-slate-50"}`}
              >
                Next
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
