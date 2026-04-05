"use client";

import { useState, useTransition } from "react";
import { updateConsent } from "@/actions/user";

interface ConsentPanelProps {
    consentGiven: boolean;
    consentTimestamp: string | null;
    consentVersion: string | null;
    marketingOptIn: boolean;
}

export function ConsentPanel({
    consentGiven,
    consentTimestamp,
    consentVersion,
    marketingOptIn: initialMarketingOptIn,
}: ConsentPanelProps) {
    const [marketing, setMarketing] = useState(initialMarketingOptIn);
    const [isPending, startTransition] = useTransition();
    const [saved, setSaved] = useState(false);

    const handleToggle = (value: boolean) => {
        setMarketing(value);
        setSaved(false);
        startTransition(async () => {
            await updateConsent(value);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        });
    };

    return (
        <div className="space-y-4">
            {/* Consent Status Badge */}
            <div className="flex items-center justify-between p-4 bg-slate-900/60 rounded-xl border border-slate-800">
                <div>
                    <p className="text-sm font-medium text-slate-200">Terms & Privacy Policy</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                        {consentGiven && consentTimestamp
                            ? `Accepted ${new Date(consentTimestamp).toLocaleDateString()} · Version ${consentVersion ?? "—"}`
                            : "No consent recorded"}
                    </p>
                </div>
                <span
                    className={`text-xs font-medium px-3 py-1 rounded-full ${consentGiven
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        }`}
                >
                    {consentGiven ? "Accepted" : "Not recorded"}
                </span>
            </div>

            {/* Marketing consent toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-900/60 rounded-xl border border-slate-800">
                <div className="flex-1 pr-4">
                    <p className="text-sm font-medium text-slate-200">Marketing Emails</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Receive course updates, news, and promotional content. You can change this anytime.
                    </p>
                </div>
                <button
                    role="switch"
                    aria-checked={marketing}
                    disabled={isPending}
                    onClick={() => handleToggle(!marketing)}
                    className={`relative w-12 h-6 rounded-full transition-all duration-300 ${marketing ? "bg-cyan-500" : "bg-slate-700"
                        } disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                >
                    <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${marketing ? "translate-x-6" : "translate-x-0"
                            }`}
                    />
                </button>
            </div>

            {saved && (
                <p className="text-xs text-green-400 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Consent preference saved
                </p>
            )}
        </div>
    );
}
