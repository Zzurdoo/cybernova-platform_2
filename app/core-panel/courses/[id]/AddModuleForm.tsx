"use client";

/**
 * app/core-panel/courses/[id]/AddModuleForm.tsx
 *
 * QA Fix EC-02: Idempotency Key (Double-Submit Prevention)
 * ─────────────────────────────────────────────────────────
 * Problem: On network drop mid-request, admin re-submits the same form
 * → two identical modules created in DB (orphaned duplicate).
 *
 * Solution: Generate a UUID `requestId` before each submission.
 * The requestId is sent to the Server Action which stores it in the DB
 * as a unique constraint. On duplicate submission, Prisma throws P2002
 * on the requestId field → createModule returns { error } instead of
 * creating a second record.
 *
 * Also fixed: Controlled title field so value is preserved on error.
 */

import React, { useState, useTransition, useCallback } from "react";
import { createModule } from "@/actions/module";

interface Props {
  courseId: string;
  nextOrder: number;
  onSuccess?: () => void;
}

function generateRequestId(): string {
  // EC-02: Client-generated idempotency key — regenerated only on success
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function AddModuleForm({ courseId, nextOrder, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [title, setTitle] = useState(""); // EC-01: Controlled field preserves draft

  // EC-02: Stable requestId per "attempt" — only rotated on success
  const [requestId, setRequestId] = useState<string>(generateRequestId);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("learningPathId", courseId);
    formData.append("order", String(nextOrder));
    formData.append("requestId", requestId); // EC-02: Idempotency token

    startTransition(async () => {
      try {
        const result = await createModule(formData);
        if (result.success) {
          setTitle(""); // Clear only on success
          setRequestId(generateRequestId()); // Rotate key for next submission
          onSuccess?.();
        } else if ("error" in result) {
          setErrorMsg((result as { error: string }).error);
          // EC-02: Keep same requestId so retry is idempotent
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to create module.";
        setErrorMsg(message);
        // EC-02: Keep same requestId — user can safely retry
      }
    });
  }, [title, courseId, nextOrder, requestId, onSuccess]);

  return (
    <div className="bg-[#161E2E] rounded-2xl border border-slate-800 p-5">
      <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
        <span className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 text-xs">+</span>
        Add New Module
      </h3>

      {errorMsg && (
        <div className="mb-3 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Module Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setErrorMsg(""); }}
            placeholder="e.g. Chapter 1: Network Fundamentals"
            required
            disabled={isPending}
            className="w-full px-3 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm placeholder-slate-600 focus:outline-none focus:border-green-500 disabled:opacity-60 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Order</label>
          <input
            type="number"
            name="order"
            defaultValue={nextOrder}
            min={1}
            required
            disabled={isPending}
            className="w-full px-3 py-2.5 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-green-500 disabled:opacity-60 transition-colors"
          />
        </div>

        {/* Hidden idempotency key */}
        <input type="hidden" name="requestId" value={requestId} />

        <button
          type="submit"
          disabled={isPending || !title.trim()}
          className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white font-semibold text-sm rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isPending && (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {isPending ? "Adding…" : "Add Module"}
        </button>
      </form>
    </div>
  );
}
