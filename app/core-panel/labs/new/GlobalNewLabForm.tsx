"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createLesson } from "@/actions/admin";
import RichEditor from "@/components/ui/RichEditor";

interface ModuleOption {
  id: string;
  title: string;
  learningPath: {
    title: string;
  };
}

export default function GlobalNewLabForm({
  modules,
}: {
  modules: ModuleOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [lessonType, setLessonType] = useState("TEXT");
  const [content, setContent] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    formData.set("content", content);

    startTransition(async () => {
      try {
        const result = await createLesson(formData);
        if (result.success) {
          router.push("/core-panel/labs");
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to create lab.");
      }
    });
  };

  return (
    <div className="card shadow mb-4">
      <div className="card-header py-3">
        <h6 className="m-0 font-weight-bold text-success">
          Create Lab / Lesson Globally
        </h6>
      </div>
      <div className="card-body bg-light">
        {errorMsg && (
          <div className="alert alert-danger py-2" role="alert">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label className="font-weight-bold text-gray-800">
              Assign To Module *
            </label>
            <select
              name="moduleId"
              className="form-control"
              required
              disabled={isPending || modules.length === 0}
            >
              <option value="">-- Select a Module --</option>
              {modules.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.title} / Course: {mod.learningPath.title}
                </option>
              ))}
            </select>
            {modules.length === 0 && (
              <small className="text-danger mt-1">
                You must create a Module first before creating Labs.
              </small>
            )}
          </div>

          <div className="form-group mb-3">
            <label className="font-weight-bold text-gray-800">
              Lab Title *
            </label>
            <input
              type="text"
              name="title"
              className="form-control mb-2"
              placeholder="e.g. Chapter 1: Video Tutorial"
              required
              disabled={isPending}
            />
          </div>

          <div className="form-group row mb-3">
            <div className="col-md-6">
              <label className="font-weight-bold text-gray-800">
                Order Priority *
              </label>
              <input
                type="number"
                name="order"
                className="form-control"
                defaultValue={1}
                required
                disabled={isPending}
              />
            </div>
            <div className="col-md-6">
              <label className="font-weight-bold text-gray-800">
                Lab Type *
              </label>
              <select
                name="type"
                className="form-control"
                value={lessonType}
                onChange={(e) => setLessonType(e.target.value)}
                disabled={isPending}
              >
                <option value="TEXT">TEXT</option>
                <option value="VIDEO">VIDEO</option>
                <option value="LAB">LAB (Interactive)</option>
                <option value="QUIZ">QUIZ</option>
              </select>
            </div>
          </div>

          {lessonType === "VIDEO" && (
            <div className="form-group mb-3">
              <label className="font-weight-bold text-gray-800">
                Video URL *
              </label>
              <input
                type="url"
                name="videoUrl"
                className="form-control"
                placeholder="https://youtube.com/..."
                required={lessonType === "VIDEO"}
                disabled={isPending}
              />
            </div>
          )}

          <div className="form-group mb-3">
            <label className="font-weight-bold text-gray-800">
              Content / Instructions (Optional)
            </label>
            <RichEditor
              value={content}
              onChange={setContent}
              disabled={isPending}
              placeholder="Write lesson text or Markdown here..."
            />
          </div>

          <button
            type="submit"
            className="btn btn-success btn-block mt-4"
            disabled={isPending || modules.length === 0}
          >
            {isPending ? "Adding..." : "Save Lab to Database"}
          </button>
        </form>
      </div>
    </div>
  );
}
