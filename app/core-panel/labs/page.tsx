import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LabsListPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const currentPage = Number(searchParams?.page) || 1;
  const pageSize = 15;
  const skip = (currentPage - 1) * pageSize;

  const [lessons, totalCount] = await Promise.all([
    prisma.lesson.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        module: {
          select: {
            title: true,
            learningPath: { select: { title: true } },
          },
        },
      },
    }),
    prisma.lesson.count(),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">
          Global Labs & Lessons Management
        </h1>
        <Link
          href="/core-panel/labs/new"
          className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
        >
          <i className="fas fa-plus fa-sm text-white-50"></i> Create New Lab
        </Link>
      </div>

      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">
            All Labs/Lessons Across Modules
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
                  <th>Type</th>
                  <th>XP</th>
                  <th>Belongs to Module</th>
                  <th>Belongs to Course</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {lessons.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center">
                      No labs found.
                    </td>
                  </tr>
                ) : (
                  lessons.map((lesson) => (
                    <tr key={lesson.id}>
                      <td className="font-weight-bold">{lesson.title}</td>
                      <td>
                        <span
                          className={`badge badge-${lesson.type === "VIDEO" ? "danger" : lesson.type === "LAB" ? "warning" : "primary"}`}
                        >
                          {lesson.type}
                        </span>
                      </td>
                      <td>
                        <i className="fas fa-star text-warning"></i> {lesson.xp}
                      </td>
                      <td>
                        <span className="badge badge-secondary">
                          {lesson.module.title}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-info">
                          {lesson.module.learningPath.title}
                        </span>
                      </td>
                      <td>{lesson.createdAt.toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-warning mr-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn btn-sm btn-danger">
                          <i className="fas fa-trash"></i>
                        </button>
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
                      href={`/core-panel/labs?page=${currentPage - 1}`}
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
                        href={`/core-panel/labs?page=${i + 1}`}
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
                      href={`/core-panel/labs?page=${currentPage + 1}`}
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
