import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ModulesListPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const currentPage = Number(searchParams?.page) || 1;
  const pageSize = 15;
  const skip = (currentPage - 1) * pageSize;

  const [modules, totalCount] = await Promise.all([
    prisma.module.findMany({
      skip,
      take: pageSize,
      orderBy: { createdAt: "desc" },
      include: {
        learningPath: { select: { title: true } },
        _count: { select: { lessons: true } },
      },
    }),
    prisma.module.count(),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Global Modules Management</h1>
        <Link
          href="/core-panel/modules/new"
          className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
        >
          <i className="fas fa-plus fa-sm text-white-50"></i> Create New Module
        </Link>
      </div>

      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">
            All Modules Across Courses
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
                  <th>Module Title</th>
                  <th>Belongs to Course</th>
                  <th>Order</th>
                  <th>Lessons Count</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {modules.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center">
                      No modules found.
                    </td>
                  </tr>
                ) : (
                  modules.map((mod) => (
                    <tr key={mod.id}>
                      <td className="font-weight-bold">{mod.title}</td>
                      <td>
                        <span className="badge badge-info">
                          {mod.learningPath.title}
                        </span>
                      </td>
                      <td>{mod.order}</td>
                      <td>{mod._count.lessons} lessons</td>
                      <td>{mod.createdAt.toLocaleDateString()}</td>
                      <td>
                        <Link
                          href={`/core-panel/modules/${mod.id}`}
                          className="btn btn-sm btn-warning"
                        >
                          Manage Lessons
                        </Link>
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
                      href={`/core-panel/modules?page=${currentPage - 1}`}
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
                        href={`/core-panel/modules?page=${i + 1}`}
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
                      href={`/core-panel/modules?page=${currentPage + 1}`}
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
