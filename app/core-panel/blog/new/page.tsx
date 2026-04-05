"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createArticle } from "@/actions/admin";
import RichEditor from "@/components/ui/RichEditor";

export default function NewArticlePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    formData.set("content", content);

    startTransition(async () => {
      try {
        const result = await createArticle(formData);
        if (result.success) {
          alert("Article successfully saved to PostgreSQL!");
          router.push("/core-panel/blog");
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to create article.");
      }
    });
  };

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Write New Article</h1>
        <a
          href="/core-panel/blog"
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to
          Articles
        </a>
      </div>

      <div className="row">
        <div className="col-lg-8">
          {/* Basic Card Example */}
          <div className="card shadow mb-4">
            <div className="card-header py-3">
              <h6 className="m-0 font-weight-bold text-primary">
                Article Content Editor
              </h6>
            </div>
            <div className="card-body">
              {errorMsg && (
                <div className="alert alert-danger" role="alert">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                  <label
                    htmlFor="title"
                    className="form-label font-weight-bold"
                  >
                    Article Title *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="title"
                    name="title"
                    placeholder="e.g. 5 Cybersecurity Tips for 2024"
                    required
                    disabled={isPending}
                  />
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="slug" className="form-label font-weight-bold">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="slug"
                    name="slug"
                    placeholder="e.g. 5-cybersecurity-tips-2024"
                    required
                    disabled={isPending}
                  />
                  <small className="form-text text-muted">
                    A url-friendly identifier. Must be unique.
                  </small>
                </div>

                <div className="form-group mb-4">
                  <label
                    htmlFor="content"
                    className="form-label font-weight-bold"
                  >
                    Content (Markdown Supported) *
                  </label>
                  <RichEditor
                    value={content}
                    onChange={setContent}
                    disabled={isPending}
                    placeholder="Write your article content here..."
                  />
                </div>

                <div className="form-group form-check mb-4">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="published"
                    name="published"
                    value="true"
                    disabled={isPending}
                  />
                  <label
                    className="form-check-label font-weight-bold"
                    htmlFor="published"
                  >
                    Publish Immediately?
                  </label>
                </div>

                <hr />

                <div className="d-flex justify-content-end">
                  <button
                    type="submit"
                    className="btn btn-primary btn-icon-split"
                    disabled={isPending}
                  >
                    <span className="icon text-white-50">
                      {isPending ? (
                        <i className="fas fa-spinner fa-spin"></i>
                      ) : (
                        <i className="fas fa-paper-plane"></i>
                      )}
                    </span>
                    <span className="text">
                      {isPending
                        ? "Saving to PostgreSQL..."
                        : "Publish Article"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow mb-4">
            <div className="card-header py-3">
              <h6 className="m-0 font-weight-bold text-primary">
                PostgreSQL Architecture Info
              </h6>
            </div>
            <div className="card-body">
              <p>
                This form directly communicates with the{" "}
                <code>actions/admin.ts</code> Next.js Server Action.
              </p>
              <p className="mb-0">
                When you hit save, the server action verifies you as an ADMIN,
                fetches your User ID from the active Session, and accurately
                injects it as a <strong>Foreign Key (authorId)</strong> into the
                PostgreSQL <code>Article</code> table.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
