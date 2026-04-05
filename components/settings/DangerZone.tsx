"use client";

/**
 * components/settings/DangerZone.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * GDPR Art. 17 — Right to Erasure UI
 * Requires user to type "delete my account" to confirm deletion.
 * Shows exactly what data will and will NOT be deleted (transparency).
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useTransition } from "react";
import { deleteMyAccount } from "@/actions/user";

export function DangerZone() {
    const [isOpen, setIsOpen] = useState(false);
    const [confirmation, setConfirmation] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const REQUIRED_TEXT = "delete my account";
    const isConfirmed = confirmation.toLowerCase() === REQUIRED_TEXT;

    const handleDelete = () => {
        setError(null);
        startTransition(async () => {
            const result = await deleteMyAccount(confirmation);
            if (result?.error) {
                setError(result.error);
            }
            // On success, the server redirects to "/" — no client handling needed
        });
    };

    return (
        <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                        />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white mb-1">Delete Account</h3>
                    <p className="text-sm text-slate-400">
                        Permanently delete your account and anonymize all personal data under{" "}
                        <span className="text-red-400 font-medium">GDPR Article 17 (Right to Erasure)</span>.
                    </p>
                </div>
            </div>

            {/* Data transparency card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
                    <p className="text-xs font-semibold text-red-400 uppercase tracking-wide mb-3">
                        Will be anonymized
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-400">
                        {["Name → 'Deleted User'", "Email → anonymous placeholder", "Profile picture", "Password & OAuth tokens", "MFA secrets"].map((item) => (
                            <li key={item} className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-xs">✕</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
                    <p className="text-xs font-semibold text-green-400 uppercase tracking-wide mb-3">
                        Kept (anonymized)
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-400">
                        {["Learning progress (aggregate stats)", "Forum posts (shown as 'Deleted User')", "Audit log entries (legal requirement)", "Course enrollment records"].map((item) => (
                            <li key={item} className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center text-xs">✓</span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {!isOpen ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="px-5 py-2.5 bg-red-500/10 text-red-400 border border-red-500/40 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-all"
                >
                    I want to delete my account
                </button>
            ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="bg-red-950/30 border border-red-500/40 rounded-xl p-4">
                        <p className="text-sm text-red-300 mb-1 font-medium">
                            This action is irreversible. Your personal data will be anonymized immediately.
                        </p>
                        <p className="text-xs text-slate-500">
                            You have a 30-day grace period before hard deletion. To proceed, type:{" "}
                            <code className="text-red-400 bg-red-500/10 px-1 rounded">delete my account</code>
                        </p>
                    </div>

                    <div>
                        <input
                            type="text"
                            value={confirmation}
                            onChange={(e) => { setConfirmation(e.target.value); setError(null); }}
                            placeholder="delete my account"
                            disabled={isPending}
                            className="w-full px-4 py-3 bg-[#0B0F1A] border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-red-500 transition-all disabled:opacity-60 placeholder-slate-600"
                        />
                    </div>

                    {error && (
                        <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            onClick={handleDelete}
                            disabled={!isConfirmed || isPending}
                            className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isPending ? "Deleting account..." : "Confirm Deletion"}
                        </button>
                        <button
                            onClick={() => { setIsOpen(false); setConfirmation(""); setError(null); }}
                            disabled={isPending}
                            className="px-5 py-2.5 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg text-sm transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
