import { Suspense } from "react";
import { getLeaderboard, LeaderboardEntry } from "@/lib/data/leaderboard";
import LeaderboardTabs from "./LeaderboardTabs";
import { getCurrentMonthYear } from "@/lib/gamification";
import { Trophy, Zap, Crown, Medal } from "lucide-react";

export const metadata = {
    title: "Leaderboard | NetSec Academy",
    description: "See who is dominating the NetSec Academy rankings this month and all-time.",
};

// Prize medals for top 3 ranks
const RANK_CONFIG: Record<number, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
    1: {
        icon: <Crown className="w-5 h-5" />,
        color: "text-yellow-700",
        bg: "bg-yellow-50",
        border: "border-yellow-300",
    },
    2: {
        icon: <Medal className="w-5 h-5" />,
        color: "text-slate-600",
        bg: "bg-slate-100",
        border: "border-slate-300",
    },
    3: {
        icon: <Medal className="w-5 h-5" />,
        color: "text-orange-700",
        bg: "bg-orange-50",
        border: "border-orange-300",
    },
};

function RankBadge({ rank }: { rank: number }) {
    const config = RANK_CONFIG[rank];
    if (config) {
        return (
            <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center border font-black text-sm ${config.color} ${config.bg} ${config.border}`}
            >
                {config.icon}
            </div>
        );
    }
    return (
        <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-gray-200 bg-gray-50 text-gray-500 font-bold text-sm">
            {rank}
        </div>
    );
}

function Avatar({ name, image }: { name: string | null; image: string | null }) {
    if (image) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={name ?? "User"} className="w-10 h-10 rounded-full object-cover border border-gray-200" />
        );
    }
    // Initials fallback
    const initials = name
        ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
        : "??";
    return (
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-sm border border-gray-200 shrink-0">
            {initials}
        </div>
    );
}

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
    const isTopThree = entry.rank <= 3;

    return (
        <div
            className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${isTopThree
                    ? "bg-gradient-to-r from-amber-50/60 to-transparent border-l-4 border-l-yellow-400"
                    : "hover:bg-gray-50"
                }`}
        >
            {/* Rank */}
            <div className="shrink-0">
                <RankBadge rank={entry.rank} />
            </div>

            {/* Avatar */}
            <Avatar name={entry.name} image={entry.image} />

            {/* Name */}
            <div className="flex-1 min-w-0">
                <p className={`font-bold truncate ${isTopThree ? "text-gray-900 text-base" : "text-gray-800 text-sm"}`}>
                    {entry.name ?? "Anonymous Operator"}
                </p>
                {isTopThree && (
                    <p className="text-xs text-gray-500 font-medium">
                        {entry.rank === 1 ? "👑 Rank #1 — Top Operator" : entry.rank === 2 ? "🥈 Runner-Up" : "🥉 Third Place"}
                    </p>
                )}
            </div>

            {/* XP */}
            <div className="flex items-center gap-1.5 shrink-0">
                <Zap className={`w-4 h-4 ${isTopThree ? "text-yellow-500" : "text-primary"}`} />
                <span className={`font-black tabular-nums ${isTopThree ? "text-yellow-700 text-lg" : "text-primary text-base"}`}>
                    {entry.xp.toLocaleString()}
                </span>
                <span className="text-xs text-gray-400 font-medium">XP</span>
            </div>
        </div>
    );
}

function EmptyState({ timeframe }: { timeframe: "monthly" | "all-time" }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <Trophy className="w-16 h-16 text-gray-200 mb-4" />
            <h3 className="text-lg font-bold text-gray-600 mb-1">No rankings yet</h3>
            <p className="text-sm text-gray-400 max-w-xs">
                {timeframe === "monthly"
                    ? "No XP has been earned this month. Complete lessons to appear on the board!"
                    : "Complete lessons to earn XP and rank up!"}
            </p>
        </div>
    );
}

interface PageProps {
    searchParams: Promise<{ tab?: string }>;
}

export default async function LeaderboardPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const tab = params.tab === "all-time" ? "all-time" : "monthly";
    const monthYear = getCurrentMonthYear();

    const entries = await getLeaderboard(tab);

    return (
        <div className="max-w-3xl mx-auto py-8 px-4 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        Leaderboard
                    </h1>
                    <p className="text-gray-500 mt-0.5 text-sm">
                        {tab === "monthly"
                            ? `Monthly rankings for ${monthYear} — resets next month automatically.`
                            : "All-time cumulative XP ranking across the academy."}
                    </p>
                </div>

                <Suspense fallback={<div className="h-11 w-56 bg-gray-100 rounded-xl animate-pulse" />}>
                    <LeaderboardTabs activeTab={tab} />
                </Suspense>
            </div>

            {/* Top 3 Spotlight */}
            {entries.length >= 3 && (
                <div className="grid grid-cols-3 gap-3">
                    {/* 2nd place — left */}
                    {(() => {
                        const e = entries[1];
                        return (
                            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center text-center shadow-sm mt-6">
                                <Avatar name={e.name} image={e.image} />
                                <span className="text-2xl mt-2">🥈</span>
                                <p className="font-bold text-gray-900 text-sm mt-1 truncate w-full">{e.name ?? "?"}</p>
                                <p className="text-base font-black text-slate-600 mt-0.5">{e.xp.toLocaleString()} XP</p>
                            </div>
                        );
                    })()}

                    {/* 1st place — center, taller */}
                    {(() => {
                        const e = entries[0];
                        return (
                            <div className="bg-gradient-to-b from-yellow-50 to-white border-2 border-yellow-300 rounded-2xl p-4 flex flex-col items-center text-center shadow-md">
                                <Avatar name={e.name} image={e.image} />
                                <span className="text-3xl mt-2">👑</span>
                                <p className="font-extrabold text-gray-900 text-sm mt-1 truncate w-full">{e.name ?? "?"}</p>
                                <p className="text-lg font-black text-yellow-700 mt-0.5">{e.xp.toLocaleString()} XP</p>
                            </div>
                        );
                    })()}

                    {/* 3rd place — right */}
                    {(() => {
                        const e = entries[2];
                        return (
                            <div className="bg-white border border-orange-200 rounded-2xl p-4 flex flex-col items-center text-center shadow-sm mt-6">
                                <Avatar name={e.name} image={e.image} />
                                <span className="text-2xl mt-2">🥉</span>
                                <p className="font-bold text-gray-900 text-sm mt-1 truncate w-full">{e.name ?? "?"}</p>
                                <p className="text-base font-black text-orange-700 mt-0.5">{e.xp.toLocaleString()} XP</p>
                            </div>
                        );
                    })()}
                </div>
            )}

            {/* Full Ranked List */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                        {tab === "monthly" ? `📅 ${monthYear} Rankings` : "🏆 All-Time Rankings"}
                    </h2>
                    <span className="text-xs text-gray-400 font-medium">Top {entries.length} players</span>
                </div>

                {entries.length === 0 ? (
                    <EmptyState timeframe={tab} />
                ) : (
                    <div className="divide-y divide-gray-100">
                        {entries.map((entry) => (
                            <LeaderboardRow key={entry.userId} entry={entry} />
                        ))}
                    </div>
                )}
            </div>

            <p className="text-center text-xs text-gray-400">
                Complete lessons and quizzes to earn XP and climb the ranks. Monthly rankings reset on the 1st of each month.
            </p>
        </div>
    );
}
