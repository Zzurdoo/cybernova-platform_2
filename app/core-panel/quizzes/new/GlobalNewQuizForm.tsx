"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createQuiz } from "@/actions/admin";

interface ModuleOption {
  id: string;
  title: string;
  learningPath: {
    title: string;
  };
  quiz?: { id: string } | null; // check if already has quiz
}

export default function GlobalNewQuizForm({
  modules,
}: {
  modules: ModuleOption[];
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
        const result = await createQuiz(formData);
        if (result.success) {
          router.push("/core-panel/quizzes");
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to create quiz.");
      }
    });
  };

  return (
    <div className="card shadow mb-4">
      <div className="card-header py-3">
        <h6 className="m-0 font-weight-bold text-success">
          Create Quiz Globally
        </h6>
      </div>
      <div className="card-body bg-light">
        {errorMsg && (
          <div className="alert alert-danger py-2" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="alert alert-info py-2" role="alert">
          <i className="fas fa-info-circle mr-2"></i>A module can only have{" "}
          <strong>one</strong> quiz attached to it. Modules that already have a
          quiz are disabled below.
        </div>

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
              <option value="">-- Select an Available Module --</option>
              {modules.map((mod) => {
                const hasQuiz = !!mod.quiz;
                return (
                  <option key={mod.id} value={mod.id} disabled={hasQuiz}>
                    {hasQuiz ? "[Already has Quiz] " : ""}
                    {mod.title} / Course: {mod.learningPath.title}
                  </option>
                );
              })}
            </select>
            {modules.length === 0 && (
              <small className="text-danger mt-1">
                You must create a Module first before creating Quizzes.
              </small>
            )}
          </div>

          <div className="form-group mb-4">
            <label className="font-weight-bold text-gray-800">
              Quiz Title *
            </label>
            <input
              type="text"
              name="title"
              className="form-control mb-2"
              placeholder="e.g. Chapter 1 Final Test"
              required
              disabled={isPending}
            />
          </div>

          <button
            type="submit"
            className="btn btn-success btn-block"
            disabled={isPending || modules.length === 0}
          >
            {isPending ? "Adding Quiz..." : "Save Quiz to Database"}
          </button>
        </form>
      </div>
    </div>
  );
}
