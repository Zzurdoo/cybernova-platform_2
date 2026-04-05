/**
 * lib/gamification.ts
 * ──────────────────────────────────────────────────────────────────────────
 * Core XP Engine for NetSec Academy.
 * 
 * Architecture: Time-Bucketed Ledger
 * ─ User.xp  = All-time cumulative XP (never decremented)
 * ─ MonthlyLeaderboard = Appended-to monthly record ("YYYY-MM" bucket)
 *
 * Both writes are wrapped in a prisma.$transaction to guarantee atomicity.
 * If either write fails, the entire operation rolls back cleanly.
 */

import { prisma } from "@/lib/prisma";

/**
 * Determines the current UTC month bucket string in "YYYY-MM" format.
 * Using UTC avoids timezone drift causing incorrect bucket assignment.
 */
export function getCurrentMonthYear(): string {
    const now = new Date();
    const year = now.getUTCFullYear();
    // getUTCMonth() is 0-indexed, so add 1 and pad to 2 digits
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
}

/**
 * awardXp — Atomically grants XP to a user.
 *
 * Step A: Increments User.xp (all-time total).
 * Step B: Upserts MonthlyLeaderboard for the current "YYYY-MM" bucket,
 *         creating the record if it does not exist yet,
 *         or incrementing its xp field if it already does.
 *
 * @param userId - The CUID of the student receiving XP.
 * @param amount - How many XP points to award (must be positive).
 */
export async function awardXp(userId: string, amount: number): Promise<void> {
    if (amount <= 0) return; // Guard: avoid negatives or zero no-ops

    const monthYear = getCurrentMonthYear();

    await prisma.$transaction([
        // Step A: Increment the all-time XP on the User model
        prisma.user.update({
            where: { id: userId },
            data: { xp: { increment: amount } },
        }),

        // Step B: Upsert the current month's ledger record
        // Creates "2026-03" row if not present; increments if exists.
        prisma.monthlyLeaderboard.upsert({
            where: {
                userId_monthYear: { userId, monthYear },
            },
            create: {
                userId,
                monthYear,
                xp: amount,
            },
            update: {
                xp: { increment: amount },
            },
        }),
    ]);
}
