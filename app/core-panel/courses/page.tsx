import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import DeleteCourseButton from "./DeleteCourseButton";

export const dynamic = "force-dynamic";

export default async function CoursesListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Number(page) || 1;
  const pageSize = 10;
  const skip = (currentPage - 1) * pageSize;

  const [courses, totalCount] = await Promise.all([
    prisma.learningPath.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { modules: true, enrollments: true },
        },
      },
    }),
    prisma.learningPath.count(),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Course Management</h1>
        <Link
          href="/core-panel/courses/new"
          className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
        >
          <i className="fas fa-plus fa-sm text-white-50"></i> Create New Course
        </Link>
      </div>

      {/* DataTales Example */}
      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">
            PostgreSQL: Learning Paths
          </h6>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table
              className="table table-bordered"
              width="100%"
              cellSpacing="0"
            >
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Slug</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th>Modules</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center">
                      No courses found in database.
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course.id}>
                      <td>{course.title}</td>
                      <td>
                        <code>{course.slug}</code>
                      </td>
                      <td>
                        <span
                          className={`badge badge-${course.level === "Beginner" ? "success" : course.level === "Intermediate" ? "warning" : "danger"}`}
                        >
                          {course.level}
                        </span>
                      </td>
                      <td>
                        {course.published ? (
                          <span className="badge badge-success">Published</span>
                        ) : (
                          <span className="badge badge-secondary">Draft</span>
                        )}
                      </td>
                      <td>{course._count.modules}</td>
                      <td>{course.createdAt.toLocaleDateString()}</td>
                      <td className="d-flex gap-1 align-items-center">
                        <Link
                          href={`/core-panel/courses/${course.id}`}
                          className="btn btn-sm btn-info"
                        >
                          Manage Modules
                        </Link>
                        <DeleteCourseButton
                          courseId={course.id}
                          courseTitle={course.title}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-end mt-3">
              <nav aria-label="Page navigation">
                <ul className="pagination">
                  <li
                    className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                  >
                    <Link
                      className="page-link"
                      href={`/core-panel/courses?page=${currentPage - 1}`}
                    >
                      Previous
                    </Link>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li
                      key={i}
                      className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
                    >
                      <Link
                        className="page-link"
                        href={`/core-panel/courses?page=${i + 1}`}
                      >
                        {i + 1}
                      </Link>
                    </li>
                  ))}
                  <li
                    className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                  >
                    <Link
                      className="page-link"
                      href={`/core-panel/courses?page=${currentPage + 1}`}
                    >
                      Next
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
