import { getAcademyMetrics } from "@/lib/data/admin-analytics";
import { Users, GraduationCap, CheckCircle, AlertTriangle, Trophy } from "lucide-react";

export const metadata = {
    title: "Admin Analytics | NetSec Academy",
};

export default async function AdminAnalyticsPage() {
    const data = await getAcademyMetrics();

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Academy Analytics</h1>
                <p className="text-gray-500">Global performance metrics, course engagement, and student risk management.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-blue-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-500">
                        <Users className="w-24 h-24 text-gray-900" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <Users className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Total Students</h3>
                    </div>
                    <p className="text-4xl font-extrabold text-gray-900">{data.kpis.totalStudents.toLocaleString()}</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-purple-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-500">
                        <GraduationCap className="w-24 h-24 text-gray-900" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                            <GraduationCap className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Active Enrollments</h3>
                    </div>
                    <p className="text-4xl font-extrabold text-gray-900">{data.kpis.totalEnrollments.toLocaleString()}</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-500">
                        <CheckCircle className="w-24 h-24 text-gray-900" />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Lessons Completed</h3>
                    </div>
                    <p className="text-4xl font-extrabold text-gray-900">{data.kpis.totalLessonsCompleted.toLocaleString()}</p>
                </div>
            </div>

            {/* Course Metrics */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">Course Conversion & Completion Rates</h2>
                </div>
                <div className="p-8">
                    <div className="space-y-8">
                        {data.courseMetrics.map(course => (
                            <div key={course.id} className="space-y-3 group">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <span className="text-lg font-bold text-gray-900 block mb-1 group-hover:text-primary transition-colors">{course.title}</span>
                                        <span className="text-sm font-medium text-gray-500">
                                            {course.totalCompleted} <span className="text-gray-400">of</span> {course.totalEnrolled} <span className="text-gray-400">students finished</span>
                                        </span>
                                    </div>
                                    <span className="text-2xl font-black text-gray-900">{course.completionRate}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden border border-gray-200">
                                    <div
                                        className="bg-gradient-to-r from-blue-600 via-cyan-500 to-teal-400 h-full rounded-full transition-all duration-1000 ease-out relative"
                                        style={{ width: `${course.completionRate}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {data.courseMetrics.length === 0 && (
                            <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                                <span className="block text-4xl mb-4">📭</span>
                                <span className="block font-medium">No courses active yet.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Leaderboard and Risk Table */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3 tracking-tight">
                        <Trophy className="w-6 h-6 text-yellow-500" />
                        Top 10 Students & Risk Ledger
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-bold border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-5">Rank / Student</th>
                                <th className="px-6 py-5">Email Record</th>
                                <th className="px-6 py-5 text-right">Total XP</th>
                                <th className="px-6 py-5 text-center">Longest Streak</th>
                                <th className="px-6 py-5">Engagement Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {data.leaderboard.map((student, idx) => (
                                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : idx === 1 ? 'bg-gray-200 text-gray-700' : idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                                                {idx + 1}
                                            </div>
                                            <span className="font-bold text-gray-900 text-base">{student.name || "Unknown Operator"}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{student.email}</td>
                                    <td className="px-6 py-4 text-right font-black text-primary text-lg">
                                        {student.xp.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="inline-flex items-center justify-center px-3 py-1 bg-orange-50 text-orange-600 rounded-full font-bold text-xs border border-orange-200">
                                            {student.longestStreak} Days
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {student.isAtRisk ? (
                                            <span className="inline-flex gap-2 items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200">
                                                <AlertTriangle className="w-4 h-4" />
                                                At Risk (\u003e7d)
                                            </span>
                                        ) : (
                                            <span className="inline-flex gap-2 items-center px-3 py-1.5 rounded-lg text-xs font-bold bg-green-50 text-green-600 border border-green-200">
                                                <CheckCircle className="w-4 h-4" />
                                                Active
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {data.leaderboard.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">
                                        No students currently mapped in the ledger.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
