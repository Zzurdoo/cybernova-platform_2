"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createModule } from "@/actions/module";

interface CourseOption {
  id: string;
  title: string;
}

export default function GlobalNewModuleForm({
  courses,
}: {
  courses: CourseOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        const result = await createModule(formData);
        if (result.success) {
          router.push("/core-panel/modules");
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to create module.";
        setErrorMsg(message);
      }
    });
  };

  return (
    <div className="card shadow mb-4">
      <div className="card-header py-3">
        <h6 className="m-0 font-weight-bold text-success">
          Create Module Globally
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
              Assign To Course (Learning Path) *
            </label>
            <select
              name="learningPathId"
              className="form-control"
              required
              disabled={isPending || courses.length === 0}
            >
              <option value="">-- Select a Course --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            {courses.length === 0 && (
              <small className="text-danger mt-1">
                You must create a Course first before creating Modules.
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="font-weight-bold text-gray-800">
              Module Title *
            </label>
            <input
              type="text"
              name="title"
              className="form-control mb-2"
              placeholder="e.g. Chapter 1: Basics"
              required
              disabled={isPending}
            />
          </div>

          <div className="form-group row">
            <div className="col-12">
              <label className="font-weight-bold text-gray-800">
                Order Priority
              </label>
              <input
                type="number"
                name="order"
                className="form-control mb-3"
                defaultValue={1}
                required
                disabled={isPending}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-success btn-block"
            disabled={isPending || courses.length === 0}
          >
            {isPending ? "Adding..." : "Save Module"}
          </button>
        </form>
      </div>
    </div>
  );
}
