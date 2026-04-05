import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import Link from "next/link";
import { AuditLogTable } from "@/components/admin/AuditLogTable";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

interface PageProps {
    searchParams: {
        page?: string;
        action?: string;
        outcome?: string;
        actor?: string;
    };
}

export default async function AuditLogsPage({ searchParams }: PageProps) {
    // RBAC: SUPER_ADMIN only
    await requireRole("isSuperAdmin");

    const currentPage = Math.max(1, Number(searchParams.page) || 1);
    const skip = (currentPage - 1) * PAGE_SIZE;

    // Build dynamic where clause from filters
    const where: Record<string, unknown> = {};
    if (searchParams.action) where.action = searchParams.action;
    if (searchParams.outcome) where.outcome = searchParams.outcome;
    if (searchParams.actor) {
        where.OR = [
            { actorId: { contains: searchParams.actor } },
        ];
    }

    const [logs, totalCount, actionCounts] = await Promise.all([
        prisma.auditLog.findMany({
            where,
            skip,
            take: PAGE_SIZE,
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: { id: true, name: true, email: true, image: true },
                },
            },
        }),
        prisma.auditLog.count({ where }),
        // Aggregate stats for the summary cards
        prisma.auditLog.groupBy({
            by: ["outcome"],
            _count: { outcome: true },
        }),
    ]);

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    // Build outcome stats
    const stats = {
        total: totalCount,
        success: actionCounts.find((a) => a.outcome === "SUCCESS")?._count.outcome ?? 0,
        failure: actionCounts.find((a) => a.outcome === "FAILURE")?._count.outcome ?? 0,
        blocked: actionCounts.find((a) => a.outcome === "BLOCKED")?._count.outcome ?? 0,
    };

    // Serialize for client component
    const serializedLogs = logs.map((log) => ({
        ...log,
        createdAt: log.createdAt.toISOString(),
        user: log.user
            ? { ...log.user }
            : null,
    }));

    return (
        <div className="min-h-screen bg-[#0B0F1A] p-6 md:p-8">
            {/* Page Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center">
                        <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Forensic Audit Log</h1>
                        <p className="text-slate-400 text-sm">SOC 2 CC7 · GDPR Art. 5 Accountability · Non-repudiable, append-only</p>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: "Total Events", value: stats.total.toLocaleString(), color: "cyan", icon: "📊" },
                    { label: "Success", value: stats.success.toLocaleString(), color: "green", icon: "✅" },
                    { label: "Failures", value: stats.failure.toLocaleString(), color: "yellow", icon: "⚠️" },
                    { label: "Blocked", value: stats.blocked.toLocaleString(), color: "red", icon: "🚫" },
                ].map(({ label, value, color, icon }) => (
                    <div key={label} className={`bg-[#161E2E] rounded-2xl border border-${color}-500/20 p-4`}>
                        <div className="text-2xl mb-1">{icon}</div>
                        <div className={`text-2xl font-bold text-${color}-400`}>{value}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="bg-[#161E2E] rounded-2xl border border-slate-800 p-5 mb-6">
                <form className="flex flex-wrap gap-3 items-end">
                    <div className="flex-1 min-w-40">
                        <label className="block text-xs text-slate-400 mb-1.5 font-medium">Action Type</label>
                        <select
                            name="action"
                            defaultValue={searchParams.action ?? ""}
                            className="w-full bg-[#0B0F1A] border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500"
                        >
                            <option value="">All actions</option>
                            {["LOGIN", "LOGIN_FAILED", "REGISTER", "PROFILE_UPDATE", "CONSENT_GIVEN",
                                "MARKETING_OPT_IN", "MARKETING_OPT_OUT", "ACCOUNT_DELETED", "ACCOUNT_ANONYMIZED",
                                "CREATED_LEARNINGPATH", "CREATED_MODULE", "CREATED_LESSON", "CREATED_ARTICLE",
                                "CREATED_QUIZ", "LESSON_COMPLETED", "BADGE_EARNED", "UNAUTHORIZED_ACCESS", "BLOCKED"
                            ].map((a) => <option key={a} value={a}>{a.replace(/_/g, " ")}</option>)}
                        </select>
                    </div>
                    <div className="flex-1 min-w-32">
                        <label className="block text-xs text-slate-400 mb-1.5 font-medium">Outcome</label>
                        <select
                            name="outcome"
                            defaultValue={searchParams.outcome ?? ""}
                            className="w-full bg-[#0B0F1A] border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500"
                        >
                            <option value="">All outcomes</option>
                            <option value="SUCCESS">SUCCESS</option>
                            <option value="FAILURE">FAILURE</option>
                            <option value="BLOCKED">BLOCKED</option>
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-all"
                        >
                            Filter
                        </button>
                        <Link
                            href="/core-panel/audit-logs"
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-all border border-slate-700"
                        >
                            Clear
                        </Link>
                    </div>
                </form>
            </div>

            {/* Main Table */}
            <div className="bg-[#161E2E] rounded-2xl border border-slate-800 overflow-hidden mb-6">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                        Showing <span className="text-white font-medium">{logs.length}</span> of{" "}
                        <span className="text-white font-medium">{totalCount.toLocaleString()}</span> events
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                        Live feed — most recent first
                    </div>
                </div>

                <AuditLogTable logs={serializedLogs} />
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        Page {currentPage} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                        {currentPage > 1 && (
                            <Link
                                href={`/core-panel/audit-logs?page=${currentPage - 1}&action=${searchParams.action ?? ""}&outcome=${searchParams.outcome ?? ""}`}
                                className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg hover:bg-slate-700 border border-slate-700 transition-all"
                            >
                                ← Previous
                            </Link>
                        )}
                        <span className="px-4 py-2 bg-violet-600/20 text-violet-300 text-sm rounded-lg border border-violet-500/30">
                            {currentPage}
                        </span>
                        {currentPage < totalPages && (
                            <Link
                                href={`/core-panel/audit-logs?page=${currentPage + 1}&action=${searchParams.action ?? ""}&outcome=${searchParams.outcome ?? ""}`}
                                className="px-4 py-2 bg-slate-800 text-slate-300 text-sm rounded-lg hover:bg-slate-700 border border-slate-700 transition-all"
                            >
                                Next →
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
