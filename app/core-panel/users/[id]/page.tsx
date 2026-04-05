import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { notFound } from "next/navigation";
import { Shield, ShieldAlert, BookOpen, AlertCircle, ArrowLeft, TerminalSquare, Activity, Trash2 } from "lucide-react";
import Link from "next/link";
import { toggleUserSuspension, updateUserRole } from "@/actions/users";
import { deleteUser } from "@/actions/admin";

export default async function UserInterventionPage(props: {
    params: Promise<{ id: string }>;
}) {
    const params = await props.params;
    const { id } = params;

    // Enforce SUPER_ADMIN
    const actor = await requireRole("isSuperAdmin");

    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            enrollments: {
                include: {
                    learningPath: true
                }
            },
            auditLogs: {
                orderBy: { createdAt: "desc" },
                take: 5
            }
        }
    });

    if (!user) notFound();

    // Pre-bind server actions
    const suspendAccount = toggleUserSuspension.bind(null, id, true);
    const reactivateAccount = toggleUserSuspension.bind(null, id, false);

    const makeStudent = updateUserRole.bind(null, id, "STUDENT");
    const makeContentAdmin = updateUserRole.bind(null, id, "CONTENT_ADMIN");
    const makeSuperAdmin = updateUserRole.bind(null, id, "SUPER_ADMIN");

    const purgeAccount = async (formData: FormData) => {
        "use server";
        await deleteUser(id);
    };

    const isSelf = actor.user.id === id;

    return (
        <div className="max-w-5xl space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div>
                <Link
                    href="/core-panel/users"
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Directory
                </Link>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
                            {user.name || "Anonymous User"}
                            {user.isSuspended && (
                                <span className="px-2.5 py-1 text-xs font-black uppercase tracking-wider bg-red-50 text-red-600 border border-red-200 rounded-md">
                                    Suspended
                                </span>
                            )}
                        </h1>
                        <p className="text-gray-500 font-mono mt-1">{user.email}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-bold text-gray-500 uppercase">Total XP</p>
                        <p className="text-3xl font-black text-primary">{user.xp.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Metrics & Enrollments */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Student Engagement Tracker (Schema-to-UI Fix) */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-orange-500" />
                            Engagement Metrics
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <p className="text-sm font-semibold text-gray-500 mb-1">Current Streak</p>
                                <p className="text-2xl font-black text-gray-900">{user.currentStreak} Days</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <p className="text-sm font-semibold text-gray-500 mb-1">Longest Streak</p>
                                <p className="text-2xl font-black text-orange-600">{user.longestStreak} Days</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <p className="text-sm font-semibold text-gray-500 mb-1">Last Study Date</p>
                                <p className="text-base font-bold text-gray-900 mt-1">
                                    {user.lastStudyDate ? new Date(user.lastStudyDate).toLocaleDateString() : "Never"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-primary" />
                            Active Enrollments ({user.enrollments.length})
                        </h2>
                        <div className="space-y-6">
                            {user.enrollments.map((enr) => (
                                <div key={enr.id} className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="font-semibold text-gray-900">{enr.learningPath.title}</span>
                                        <span className="text-sm font-bold text-primary">{enr.progress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden border border-gray-200">
                                        <div
                                            className="bg-primary h-full rounded-full transition-all duration-1000"
                                            style={{ width: `${Math.min(100, enr.progress)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {user.enrollments.length === 0 && (
                                <p className="text-gray-500 italic">User is not enrolled in any defensive learning paths yet.</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <TerminalSquare className="w-5 h-5 text-gray-400" />
                            Recent Trace Logs (Top 5)
                        </h2>
                        {user.auditLogs.length > 0 ? (
                            <ul className="space-y-3">
                                {user.auditLogs.map((log) => (
                                    <li key={log.id} className="text-sm bg-gray-50 p-3 rounded-lg border border-gray-200">
                                        <span className="text-gray-500 font-mono text-xs">{new Date(log.createdAt).toLocaleString()}</span>
                                        <div className="mt-1 flex items-center gap-2">
                                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${log.outcome === 'SUCCESS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {log.outcome}
                                            </span>
                                            <span className="font-semibold text-gray-900">{log.action}</span>
                                            {log.targetModel && (
                                                <span className="text-gray-600">on {log.targetModel}</span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500 italic">No administrative traces exist for this operator.</p>
                        )}
                    </div>
                </div>

                {/* Right Column: Admin Intervention Controls */}
                <div className="space-y-6">

                    {/* Security & Access Panel */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-red-500" />
                            Access Control Policy
                        </h2>

                        <div className="space-y-4">
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <p className="text-sm font-semibold text-gray-700 mb-2">Network State</p>
                                {user.isSuspended ? (
                                    <form action={reactivateAccount}>
                                        <button
                                            disabled={isSelf}
                                            className="w-full py-2 px-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-bold rounded-lg transition-colors"
                                        >
                                            Lift Suspension & Reactivate
                                        </button>
                                    </form>
                                ) : (
                                    <form action={suspendAccount}>
                                        <button
                                            disabled={isSelf}
                                            className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-bold rounded-lg transition-colors"
                                        >
                                            Suspend Network Privileges
                                        </button>
                                        <p className="text-xs text-gray-500 mt-2 flex items-start gap-1">
                                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                            Instantly revokes all access to courses and forum features.
                                        </p>
                                    </form>
                                )}
                            </div>

                            {/* Destructive Actions (Orphaned Server Action fix) */}
                            <div className="bg-red-50 p-4 rounded-xl border border-red-200 mt-4">
                                <p className="text-sm font-semibold text-red-700 mb-2">Danger Zone</p>
                                <form action={purgeAccount}>
                                    <button
                                        disabled={isSelf}
                                        className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-red-100 hover:bg-red-600 hover:text-white disabled:opacity-50 text-red-700 text-sm font-bold rounded-lg transition-colors border border-red-300 hover:border-red-600"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Permanently Delete User
                                    </button>
                                </form>
                                <p className="text-xs text-red-600/80 mt-2">
                                    Hard reverts user data and purges all trace records.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Role Management Panel */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            Role Management
                        </h2>

                        <p className="text-sm text-gray-600 mb-4 pb-4 border-b border-gray-200">
                            Current Role: <span className="font-bold text-gray-900">{user.role}</span>
                        </p>

                        <div className="space-y-3">
                            <form action={makeStudent}>
                                <button
                                    disabled={user.role === "STUDENT" || isSelf}
                                    className="w-full py-2 px-4 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-900 text-sm font-bold rounded-lg transition-colors"
                                >
                                    Demote to Student
                                </button>
                            </form>

                            <form action={makeContentAdmin}>
                                <button
                                    disabled={user.role === "CONTENT_ADMIN" || isSelf}
                                    className="w-full py-2 px-4 bg-white border border-purple-200 hover:bg-purple-50 disabled:opacity-50 text-purple-700 text-sm font-bold rounded-lg transition-colors"
                                >
                                    Promote to Content Admin
                                </button>
                            </form>

                            <form action={makeSuperAdmin}>
                                <button
                                    disabled={user.role === "SUPER_ADMIN" || isSelf}
                                    className="w-full py-2 px-4 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 text-red-600 text-sm font-bold rounded-lg transition-colors"
                                >
                                    Promote to Super Admin
                                </button>
                            </form>

                            {isSelf && (
                                <p className="text-xs text-center text-gray-500 italic mt-4">
                                    (You cannot modify your own administrative role)
                                </p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
