import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HelpCircle, BookOpen } from "lucide-react";
import AddLessonForm from "./AddLessonForm";
import DeleteLessonButton from "./DeleteLessonButton";

export const dynamic = "force-dynamic";

export default async function ModuleLessonsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: moduleId } = await params;


  const moduleData = await prisma.module.findUnique({
    where: { id: moduleId },
    include: {
      learningPath: { select: { id: true, title: true } },
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!moduleData) notFound();

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 mb-0 text-gray-800">
            Lessons for Module:{" "}
            <span className="text-primary">{moduleData.title}</span>
          </h1>
          <small className="text-muted">
            Part of Course: {moduleData.learningPath.title}
          </small>
        </div>

        <Link
          href={`/core-panel/courses/${moduleData.learningPath.id}`}
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to
          Course Modules
        </Link>
      </div>

      <div className="row mb-6">
        <div className="col-12">
          <div className="bg-[#161E2E] border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                <HelpCircle className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h4 className="text-white font-bold mb-1">Module Final Assessment</h4>
                <p className="text-sm text-slate-400">
                  {moduleData.quiz 
                    ? `Linked: ${moduleData.quiz.title}` 
                    : "No final quiz linked to this module yet."}
                </p>
              </div>
            </div>
            <Link 
              href={moduleData.quiz ? `/core-panel/quizzes?search=${moduleData.quiz.id}` : "/core-panel/quizzes/new?type=MODULE"}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                moduleData.quiz 
                  ? "bg-slate-800 text-slate-300 border border-slate-700 hover:text-white hover:border-slate-500" 
                  : "bg-purple-600 text-white hover:bg-purple-500 shadow-lg shadow-purple-500/20"
              }`}
            >
              {moduleData.quiz ? "Manage Quiz" : "Create Module Quiz"}
            </Link>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8">
          {/* Lessons List */}
          <div className="bg-[#161E2E] border border-slate-800 rounded-2xl overflow-hidden shadow-xl mb-4">
            <div className="px-6 py-4 border-b border-slate-800 bg-[#1C2636]">
              <h6 className="m-0 font-bold text-cyan-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Existing Lessons
              </h6>
            </div>
            <div className="card-body">
              {moduleData.lessons.length === 0 ? (
                <p className="text-center text-muted my-4">
                  No lessons found. Create one to the right.
                </p>
              ) : (
                <div className="table-responsive">
                  <table
                    className="table table-bordered"
                    width="100%"
                    cellSpacing="0"
                  >
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Type</th>
                        <th>Title</th>
                        <th>XP Reward</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {moduleData.lessons.map((lesson) => (
                        <tr key={lesson.id}>
                          <td>{lesson.order}</td>
                          <td>
                            <span
                              className={`badge badge-${lesson.type === "VIDEO" ? "danger" : lesson.type === "LAB" ? "warning" : "primary"}`}
                            >
                              {lesson.type}
                            </span>
                          </td>
                          <td className="font-weight-bold">{lesson.title}</td>
                          <td>+{lesson.xp} XP</td>
                          <td>
                            <Link 
                                href={`/core-panel/courses/${moduleData.learningPath.id}/edit`} 
                                className="btn btn-sm btn-warning mr-1"
                                title="Edit Lesson (in Course Manager)"
                            >
                              <i className="fas fa-edit"></i>
                            </Link>
                            <DeleteLessonButton lessonId={lesson.id} title={lesson.title} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          {/* Add Lesson Form */}
          <AddLessonForm
            moduleId={moduleData.id}
            nextOrder={moduleData.lessons.length + 1}
          />
        </div>
      </div>
    </div>
  );
}
