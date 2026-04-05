"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Action → color mapping for visual distinction
const ACTION_COLORS: Record<string, string> = {
    LOGIN: "cyan",
    LOGIN_FAILED: "red",
    REGISTER: "green",
    PROFILE_UPDATE: "blue",
    CONSENT_GIVEN: "teal",
    MARKETING_OPT_IN: "lime",
    MARKETING_OPT_OUT: "orange",
    ACCOUNT_DELETED: "red",
    ACCOUNT_ANONYMIZED: "red",
    CREATED_LEARNINGPATH: "violet",
    CREATED_MODULE: "violet",
    CREATED_LESSON: "violet",
    CREATED_ARTICLE: "violet",
    CREATED_QUIZ: "violet",
    LESSON_COMPLETED: "emerald",
    BADGE_EARNED: "yellow",
    UNAUTHORIZED_ACCESS: "red",
    BLOCKED: "red",
    PASSWORD_CHANGE: "orange",
};

const OUTCOME_CONFIG = {
    SUCCESS: { cls: "bg-green-500/10 text-green-400 border-green-500/20", dot: "bg-green-400" },
    FAILURE: { cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", dot: "bg-yellow-400" },
    BLOCKED: { cls: "bg-red-500/10 text-red-400 border-red-500/20", dot: "bg-red-400 animate-pulse" },
};

type LogUser = { id: string; name: string | null; email: string; image: string | null } | null;

interface AuditLogEntry {
    id: string;
    actorId: string;
    actorRole: string;
    actorIp: string | null;
    actorAgent: string | null;
    action: string;
    targetModel: string | null;
    targetId: string | null;
    previousValue: string | null;
    newValue: string | null;
    outcome: string;
    failureReason: string | null;
    createdAt: string;
    user: LogUser;
}

interface Props {
    logs: AuditLogEntry[];
}

function formatRelativeTime(isoString: string): string {
    const now = new Date();
    const date = new Date(isoString);
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(isoString).toLocaleDateString();
}

function JsonDisplay({ raw }: { raw: string | null }) {
    if (!raw) return <span className="text-slate-600 italic text-xs">—</span>;
    try {
        const parsed = JSON.parse(raw);
        return (
            <pre className="text-xs text-slate-300 bg-slate-950 rounded-lg p-3 overflow-x-auto max-h-40 border border-slate-700 font-mono">
                {JSON.stringify(parsed, null, 2)}
            </pre>
        );
    } catch {
        return <span className="text-xs text-slate-400">{raw}</span>;
    }
}

function AuditLogRow({ log }: { log: AuditLogEntry }) {
    const [expanded, setExpanded] = useState(false);

    const actionColor = ACTION_COLORS[log.action] ?? "slate";
    const outcomeConf = OUTCOME_CONFIG[log.outcome as keyof typeof OUTCOME_CONFIG] ?? OUTCOME_CONFIG.FAILURE;
    const hasDetails = log.previousValue || log.newValue || log.failureReason || log.actorIp || log.actorAgent;

    return (
        <>
            <tr
                className={`border-b border-slate-800/60 transition-colors ${hasDetails ? "cursor-pointer hover:bg-slate-800/30" : ""
                    } ${expanded ? "bg-slate-800/20" : ""}`}
                onClick={() => hasDetails && setExpanded(!expanded)}
            >
                {/* Timestamp */}
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap font-mono">
                    <div>{new Date(log.createdAt).toLocaleDateString()}</div>
                    <div className="text-slate-600">{new Date(log.createdAt).toLocaleTimeString()}</div>
                    <div className="text-slate-600 text-[10px] mt-0.5">{formatRelativeTime(log.createdAt)}</div>
                </td>

                {/* Actor */}
                <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                        {log.user?.image ? (
                            <img src={log.user.image} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                        ) : (
                            <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs text-slate-400 font-semibold flex-shrink-0">
                                {(log.user?.name ?? log.actorRole)?.[0]?.toUpperCase() ?? "?"}
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="text-sm text-slate-200 truncate max-w-32">{log.user?.name ?? "Unknown"}</p>
                            <p className="text-[10px] text-slate-500 truncate max-w-32">{log.user?.email ?? log.actorId.substring(0, 8) + "..."}</p>
                        </div>
                    </div>
                </td>

                {/* Role */}
                <td className="px-4 py-3">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${log.actorRole === "SUPER_ADMIN"
                            ? "bg-red-500/10 text-red-400 border-red-500/20"
                            : log.actorRole === "CONTENT_ADMIN"
                                ? "bg-orange-500/10 text-orange-400 border-orange-500/20"
                                : "bg-slate-700 text-slate-400 border-slate-600"
                        }`}>
                        {log.actorRole}
                    </span>
                </td>

                {/* Action */}
                <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-${actionColor}-500/10 text-${actionColor}-400 border border-${actionColor}-500/20`}>
                        {log.action.replace(/_/g, " ")}
                    </span>
                </td>

                {/* Target */}
                <td className="px-4 py-3 text-xs text-slate-400">
                    {log.targetModel ? (
                        <div>
                            <span className="text-slate-300 font-medium">{log.targetModel}</span>
                            {log.targetId && (
                                <div className="text-[10px] text-slate-600 font-mono mt-0.5 truncate max-w-24">
                                    {log.targetId.substring(0, 12)}…
                                </div>
                            )}
                        </div>
                    ) : (
                        <span className="text-slate-700">—</span>
                    )}
                </td>

                {/* Outcome */}
                <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${outcomeConf.cls}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${outcomeConf.dot}`} />
                        {log.outcome}
                    </span>
                </td>

                {/* Expand button */}
                <td className="px-4 py-3 text-center">
                    {hasDetails && (
                        <span className="text-slate-600 hover:text-slate-400 transition-colors text-xs">
                            {expanded ? "▲" : "▼"}
                        </span>
                    )}
                </td>
            </tr>

            {/* Expandable Detail Row */}
            <AnimatePresence>
                {expanded && hasDetails && (
                    <tr>
                        <td colSpan={7} className="px-0 py-0 border-b border-slate-800/60">
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 py-4 bg-slate-900/40">
                                    {/* Before / After */}
                                    {(log.previousValue || log.newValue) && (
                                        <>
                                            <div>
                                                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">Before</p>
                                                <JsonDisplay raw={log.previousValue} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">After / New Value</p>
                                                <JsonDisplay raw={log.newValue} />
                                            </div>
                                        </>
                                    )}

                                    {/* System Context */}
                                    <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3 mt-1">
                                        {log.actorIp && (
                                            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                                                <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase">IP Address</p>
                                                <p className="text-xs text-slate-300 font-mono">{log.actorIp}</p>
                                            </div>
                                        )}
                                        {log.actorAgent && (
                                            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 md:col-span-2">
                                                <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase">User Agent</p>
                                                <p className="text-xs text-slate-400 truncate">{log.actorAgent}</p>
                                            </div>
                                        )}
                                        {log.failureReason && (
                                            <div className="bg-red-500/5 rounded-lg p-3 border border-red-500/20 md:col-span-2">
                                                <p className="text-[10px] text-red-500 mb-1 font-semibold uppercase">Failure Reason</p>
                                                <p className="text-xs text-red-300">{log.failureReason}</p>
                                            </div>
                                        )}
                                        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                                            <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase">Actor ID</p>
                                            <p className="text-xs text-slate-400 font-mono">{log.actorId}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </td>
                    </tr>
                )}
            </AnimatePresence>
        </>
    );
}

export function AuditLogTable({ logs }: Props) {
    if (logs.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="text-4xl mb-4">📋</div>
                <p className="text-slate-400 font-medium">No audit events found</p>
                <p className="text-slate-600 text-sm mt-1">Try clearing your filters or check back later</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-800">
                        {["Timestamp", "Actor", "Role", "Action", "Target", "Outcome", ""].map((h) => (
                            <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {logs.map((log) => (
                        <AuditLogRow key={log.id} log={log} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
