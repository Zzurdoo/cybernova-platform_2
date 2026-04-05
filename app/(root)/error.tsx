"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function PublicAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Public App Error Caught:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-6xl font-extrabold text-red-500/80 tracking-tighter mb-4">
        Oops!
      </h1>
      <h2 className="text-2xl font-bold text-white mb-6">
        Something went horribly wrong.
      </h2>
      <p className="text-slate-400 max-w-lg mb-8">
        Our servers encountered an unexpected issue while trying to load this
        page. We've recorded the error and our engineers have been notified.
      </p>

      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="px-6 py-2 rounded-md border border-cyan-500/50 text-cyan-500 hover:bg-cyan-500/10 font-bold transition-all"
        >
          Try Again
        </button>
        <Link href="/">
          <button className="px-6 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/20 font-bold transition-all">
            Go Home
          </button>
        </Link>
      </div>
    </div>
  );
}
