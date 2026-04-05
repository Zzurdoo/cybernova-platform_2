import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddModuleForm from "./AddModuleForm";

export const dynamic = "force-dynamic";

export default async function CourseModulesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: courseId } = await params;


  const course = await prisma.learningPath.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          _count: { select: { lessons: true } },
        },
      },
    },
  });

  if (!course) notFound();

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">
          Modules for: <span className="text-primary">{course.title}</span>
        </h1>
        <Link
          href="/core-panel/courses"
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to
          Courses
        </Link>
      </div>

      <div className="row">
        <div className="col-lg-8">
          {/* Modules List */}
          <div className="card shadow mb-4">
            <div className="card-header py-3">
              <h6 className="m-0 font-weight-bold text-primary">
                Existing Modules
              </h6>
            </div>
            <div className="card-body">
              {course.modules.length === 0 ? (
                <p className="text-center text-muted my-4">
                  No modules found. Create one below.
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
                        <th>Module Title</th>
                        <th>Lessons</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {course.modules.map((mod) => (
                        <tr key={mod.id}>
                          <td>{mod.order}</td>
                          <td className="font-weight-bold">{mod.title}</td>
                          <td>{mod._count.lessons} lessons</td>
                          <td>
                            <Link
                              href={`/core-panel/modules/${mod.id}`}
                              className="btn btn-sm btn-info"
                            >
                              Manage Lessons
                            </Link>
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
          {/* Add Module Form */}
          <AddModuleForm
            courseId={course.id}
            nextOrder={course.modules.length + 1}
          />
        </div>
      </div>
    </div>
  );
}
