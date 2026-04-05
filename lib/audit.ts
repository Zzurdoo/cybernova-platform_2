// lib/audit.ts — Server-side utility. No "use server" needed here;
// this module is imported BY server actions, not called directly from the client.

/**
 * lib/audit.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Forensic Audit Log Helper
 * Centralizes all writes to the AuditLog table.
 * This function is the ONLY authorized way to create audit entries.
 *
 * Compliance: SOC 2 CC7, NIST 800-53 AU-3, GDPR Art. 5 Accountability
 *
 * IMMUTABILITY RULE:
 *   - NEVER call prisma.auditLog.update() or prisma.auditLog.delete()
 *   - Audit records are forensic evidence — they are append-only
 *   - Use PostgreSQL RLS (Row Level Security) in production to enforce this
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { prisma } from "@/lib/prisma";

// All valid action types — extend as needed
export type AuditAction =
    | "LOGIN"
    | "LOGOUT"
    | "LOGIN_FAILED"
    | "REGISTER"
    | "PASSWORD_CHANGE"
    | "PROFILE_UPDATE"
    | "ACCOUNT_DELETED"
    | "ACCOUNT_ANONYMIZED"
    | "CONSENT_GIVEN"
    | "MARKETING_OPT_IN"
    | "MARKETING_OPT_OUT"
    | "CREATED_LEARNINGPATH"
    | "UPDATED_LEARNINGPATH"
    | "DELETED_LEARNINGPATH"
    | "CREATED_MODULE"
    | "CREATED_LESSON"
    | "CREATED_ARTICLE"
    | "CREATED_QUIZ"
    | "LESSON_COMPLETED"
    | "BADGE_EARNED"
    | "UNAUTHORIZED_ACCESS"
    | "BLOCKED"
    | "UPDATED_USER_ROLE"
    | "TOGGLED_USER_SUSPENSION";

export type AuditOutcome = "SUCCESS" | "FAILURE" | "BLOCKED";

interface CreateAuditLogOptions {
    actorId: string;
    actorRole: string;
    action: AuditAction;
    outcome: AuditOutcome;
    // Optional context
    actorIp?: string;
    actorAgent?: string;
    targetModel?: string;
    targetId?: string;
    previousValue?: object | string;
    newValue?: object | string;
    failureReason?: string;
}

/**
 * writeAuditLog — fire-and-forget forensic logger
 * Called after EVERY sensitive operation. Failures are silently swallowed
 * to prevent audit logging from blocking the main business logic.
 * In production, use a dedicated logging service (e.g. Datadog, Sentry) as fallback.
 */
export async function writeAuditLog(opts: CreateAuditLogOptions): Promise<void> {
    try {
        await prisma.auditLog.create({
            data: {
                actorId: opts.actorId,
                actorRole: opts.actorRole,
                actorIp: opts.actorIp ?? null,
                actorAgent: opts.actorAgent ?? null,
                action: opts.action,
                targetModel: opts.targetModel ?? null,
                targetId: opts.targetId ?? null,
                previousValue: opts.previousValue
                    ? JSON.stringify(opts.previousValue)
                    : null,
                newValue: opts.newValue ? JSON.stringify(opts.newValue) : null,
                outcome: opts.outcome,
                failureReason: opts.failureReason ?? null,
            },
        });
    } catch (err) {
        // DO NOT rethrow — audit failure must never break UX
        // In production: send to external SIEM or logging pipeline
        console.error("[AUDIT LOG FAILURE]", err);
    }
}

/**
 * Convenience wrappers for common audit events
 */
export const audit = {
    loginSuccess: (actorId: string, role: string, ip?: string) =>
        writeAuditLog({ actorId, actorRole: role, action: "LOGIN", outcome: "SUCCESS", actorIp: ip }),

    loginFailed: (actorId: string, ip?: string) =>
        writeAuditLog({ actorId, actorRole: "UNKNOWN", action: "LOGIN_FAILED", outcome: "FAILURE", actorIp: ip }),

    register: (actorId: string, ip?: string) =>
        writeAuditLog({ actorId, actorRole: "STUDENT", action: "REGISTER", outcome: "SUCCESS", actorIp: ip }),

    consentGiven: (actorId: string, consentVersion: string) =>
        writeAuditLog({ actorId, actorRole: "STUDENT", action: "CONSENT_GIVEN", outcome: "SUCCESS", newValue: { consentVersion } }),

    accountDeleted: (actorId: string, role: string) =>
        writeAuditLog({ actorId, actorRole: role, action: "ACCOUNT_DELETED", outcome: "SUCCESS" }),

    unauthorized: (actorId: string, resource: string) =>
        writeAuditLog({ actorId, actorRole: "UNKNOWN", action: "UNAUTHORIZED_ACCESS", outcome: "BLOCKED", failureReason: resource }),

    adminCreate: (actorId: string, role: string, model: string, newId: string, data: object) =>
        writeAuditLog({ actorId, actorRole: role, action: `CREATED_${model.toUpperCase()}` as AuditAction, outcome: "SUCCESS", targetModel: model, targetId: newId, newValue: data }),
};
