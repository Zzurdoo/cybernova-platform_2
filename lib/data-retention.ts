/**
 * lib/data-retention.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * GDPR Art. 5(1)(e) — Storage Limitation
 * GDPR Art. 17     — Right to Erasure (Enforcement)
 *
 * Stages:
 *   Stage 1 (Day 0):    User requests deletion → soft-delete + immediate PII
 *                        anonymization (deleteMyAccount action)
 *   Stage 2 (Day 30+):  runDataRetentionJob → hard-deletes anonymized users
 *   Stage 3 (EC-05):    runCompensationCheck → re-anonymizes any users stuck
 *                        in half-anonymized state (failed Stage 1 mid-write)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { prisma } from "@/lib/prisma";
import { writeAuditLog } from "@/lib/audit";

export const RETENTION_DAYS = 30;

export interface RetentionResult {
    processed: number;
    hardDeleted: number;
    compensated: number; // EC-05: newly completed half-anonymizations
    errors: string[];
    runAt: string;
    nextEligibleCheck: string;
}

/**
 * runDataRetentionJob
 * Main cron entry-point. Runs Stage 3 (compensation) first, then Stage 2
 * (hard-delete) — so compensation happens before any deletion attempt.
 */
export async function runDataRetentionJob(): Promise<RetentionResult> {
    const result: RetentionResult = {
        processed: 0,
        hardDeleted: 0,
        compensated: 0,
        errors: [],
        runAt: new Date().toISOString(),
        nextEligibleCheck: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    // ── Stage 3 first: fix half-anonymized accounts (EC-05) ──────────────────
    const compensated = await runCompensationCheck();
    result.compensated = compensated.fixed;
    result.errors.push(...compensated.errors);

    // ── Stage 2: hard-delete fully anonymized accounts past threshold ─────────
    const retentionThreshold = new Date(
        Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
    );

    const eligibleUsers = await prisma.user.findMany({
        where: {
            deletedAt: { not: null, lte: retentionThreshold },
            anonymizedAt: { not: null },
        },
        select: { id: true, deletedAt: true, anonymizedAt: true },
    });

    result.processed = eligibleUsers.length;

    for (const user of eligibleUsers) {
        try {
            // Write audit log BEFORE deletion — survives via onDelete: NoAction
            await writeAuditLog({
                actorId: user.id,
                actorRole: "SYSTEM",
                action: "ACCOUNT_DELETED",
                outcome: "SUCCESS",
                targetModel: "User",
                targetId: user.id,
                newValue: {
                    gdprNote: `Hard-deleted after ${RETENTION_DAYS}-day retention period`,
                    deletedAt: user.deletedAt?.toISOString(),
                    anonymizedAt: user.anonymizedAt?.toISOString(),
                    hardDeletedAt: new Date().toISOString(),
                },
            });

            await prisma.user.delete({ where: { id: user.id } });
            result.hardDeleted++;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            result.errors.push(`Failed to delete user ${user.id}: ${message}`);
            console.error(`[DATA RETENTION] Failed to delete user ${user.id}:`, err);
        }
    }

    return result;
}

/**
 * runCompensationCheck — EC-05: Half-Anonymized Account Recovery
 * ─────────────────────────────────────────────────────────────────
 * Finds users where deleteMyAccount() partially failed:
 *   - deletedAt IS SET   (soft-delete succeeded)
 *   - anonymizedAt IS NULL  (PII anonymization failed mid-write)
 *
 * This is a GDPR violation — real email/name still in DB.
 * This function completes the anonymization atomically and logs it.
 */
export async function runCompensationCheck(): Promise<{ fixed: number; errors: string[] }> {
    const result = { fixed: 0, errors: [] as string[] };

    const halfDeleted = await prisma.user.findMany({
        where: {
            deletedAt: { not: null },
            anonymizedAt: null,
        },
        select: { id: true, deletedAt: true },
    });

    if (halfDeleted.length === 0) return result;

    console.warn(`[COMPENSATION] Found ${halfDeleted.length} half-anonymized accounts. Fixing...`);

    for (const user of halfDeleted) {
        try {
            const anonymizedEmail = `deleted_${user.id}@anonymized.invalid`;

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    anonymizedAt: new Date(),
                    name: "Deleted User",
                    email: anonymizedEmail,
                    image: null,
                    password: null,
                    username: null,
                    mfaSecret: null,
                    consentGiven: false,
                    marketingOptIn: false,
                    failedLoginAttempts: 0,
                    lockoutUntil: null,
                },
            });

            await writeAuditLog({
                actorId: user.id,
                actorRole: "SYSTEM",
                action: "ACCOUNT_ANONYMIZED",
                outcome: "SUCCESS",
                targetModel: "User",
                targetId: user.id,
                newValue: {
                    gdprNote: "Compensation: completed partial anonymization from failed deleteMyAccount",
                    compensatedAt: new Date().toISOString(),
                    originalDeletedAt: user.deletedAt?.toISOString(),
                },
            });

            result.fixed++;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            result.errors.push(`Compensation failed for user ${user.id}: ${message}`);
            console.error(`[COMPENSATION] Failed for user ${user.id}:`, err);
        }
    }

    return result;
}

/**
 * previewRetentionCandidates
 * Returns users eligible for hard-deletion WITHOUT deleting them.
 * Used by admin panel to show what next job run will process.
 */
export async function previewRetentionCandidates() {
    const retentionThreshold = new Date(
        Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
    );

    return prisma.user.findMany({
        where: {
            deletedAt: { not: null, lte: retentionThreshold },
            anonymizedAt: { not: null },
        },
        select: {
            id: true,
            deletedAt: true,
            anonymizedAt: true,
        },
        orderBy: { deletedAt: "asc" },
    });
}
