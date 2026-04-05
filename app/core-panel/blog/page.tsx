import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BlogListPage() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true, email: true } },
    },
  });

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Article Management (Blog)</h1>
        <Link
          href="/core-panel/blog/new"
          className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
        >
          <i className="fas fa-plus fa-sm text-white-50"></i> Write New Article
        </Link>
      </div>

      {/* DataTales Example */}
      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">
            PostgreSQL: Articles Table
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
                  <th>Author</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Updated At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {articles.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center">
                      No articles found in database.
                    </td>
                  </tr>
                ) : (
                  articles.map((article) => (
                    <tr key={article.id}>
                      <td>{article.title}</td>
                      <td>
                        <code>{article.slug}</code>
                      </td>
                      <td>
                        {article.author?.name ||
                          article.author?.email ||
                          "Unknown"}
                      </td>
                      <td>
                        {article.published ? (
                          <span className="badge badge-success">Published</span>
                        ) : (
                          <span className="badge badge-secondary">Draft</span>
                        )}
                      </td>
                      <td>{article.createdAt.toLocaleDateString()}</td>
                      <td>{article.updatedAt.toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-warning mr-2">
                          Edit
                        </button>
                        <button className="btn btn-sm btn-danger">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
