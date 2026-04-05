/**
 * lib/data/leaderboard.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Server-side data fetcher for the NetSec Academy Leaderboard.
 * Supports two timeframes:
 *   - "all-time"  → orders by User.xp DESC
 *   - "monthly"   → orders by MonthlyLeaderboard.xp DESC for current month
 */

import { prisma } from "@/lib/prisma";
import { getCurrentMonthYear } from "@/lib/gamification";

export type LeaderboardEntry = {
    rank: number;
    userId: string;
    name: string | null;
    image: string | null;
    xp: number;
};

export async function getLeaderboard(
    timeframe: "monthly" | "all-time"
): Promise<LeaderboardEntry[]> {
    if (timeframe === "all-time") {
        const users = await prisma.user.findMany({
            where: {
                deletedAt: null,
                role: "STUDENT",
                xp: { gt: 0 },
            },
            orderBy: { xp: "desc" },
            take: 50,
            select: {
                id: true,
                name: true,
                image: true,
                xp: true,
            },
        });

        return users.map((u, i) => ({
            rank: i + 1,
            userId: u.id,
            name: u.name,
            image: u.image,
            xp: u.xp,
        }));
    }

    // Monthly: query the time-bucketed ledger for the current month
    const monthYear = getCurrentMonthYear();

    const entries = await prisma.monthlyLeaderboard.findMany({
        where: { monthYear },
        orderBy: { xp: "desc" },
        take: 50,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                    deletedAt: true,
                },
            },
        },
    });

    return entries
        .filter((e) => e.user.deletedAt === null) // exclude deleted/anonymized users
        .map((e, i) => ({
            rank: i + 1,
            userId: e.userId,
            name: e.user.name,
            image: e.user.image,
            xp: e.xp,
        }));
}
