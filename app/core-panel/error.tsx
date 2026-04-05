"use client";

/**
 * app/core-panel/error.tsx — Upgraded Admin Error Boundary
 *
 * QA Fixes Applied:
 *   EC-04: requireRole() throw no longer causes whitescreen
 *   Security: error.message is NOT shown to the user (prevents info leak)
 *   UX: Session expiry shows "Sign In Again" CTA instead of generic retry
 */

import { useEffect } from "react";
import Link from "next/link";

export default function CorePanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, send to Sentry/Datadog: Sentry.captureException(error)
    console.error("[Admin Panel Error]", error.message, error.digest);
  }, [error]);

  const isAuthError =
    error.message.toLowerCase().includes("unauthorized") ||
    error.message.toLowerCase().includes("insufficient privileges") ||
    error.message.toLowerCase().includes("session");

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 mb-5">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-white mb-2">
          {isAuthError ? "Session Expired" : "Admin Panel Error"}
        </h2>

        <p className="text-slate-400 text-sm mb-1">
          {isAuthError
            ? "Your session has expired or you lack permission for this action."
            : "An unexpected error occurred. Our team has been notified."}
        </p>

        {/* Show digest only — never show raw error.message (security) */}
        {error.digest && (
          <p className="text-slate-600 text-xs mb-5 font-mono">
            Ref: {error.digest}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-5">
          {isAuthError ? (
            <Link
              href="/admin-login"
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
            >
              Sign In Again
            </Link>
          ) : (
            <button
              onClick={reset}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
            >
              Try Again
            </button>
          )}
          <Link
            href="/core-panel"
            className="px-5 py-2.5 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg text-sm border border-slate-700 transition-all"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
