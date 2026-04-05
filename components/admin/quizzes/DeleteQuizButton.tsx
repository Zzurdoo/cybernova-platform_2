"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DeleteQuizButton({ quizId }: { quizId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this quiz? This action is irreversible and will delete all associated questions.")) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.refresh();
      } else {
        alert("Failed to delete quiz.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while deleting the quiz.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={loading}
      className={`p-2 bg-white text-slate-400 hover:text-red-600 rounded-lg transition-colors border border-slate-200 hover:border-red-200 ${loading ? "opacity-30 cursor-not-allowed" : ""}`}
      title="Delete Quiz"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
