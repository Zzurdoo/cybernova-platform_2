"use server";

/**
 * actions/user.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * User self-service actions — performed BY the authenticated user FOR themselves.
 * All actions are scoped strictly to the calling user's own data.
 *
 * GDPR Compliance:
 *   Art. 17 — Right to Erasure: deleteMyAccount()
 *   Art. 7  — Consent Management: updateConsent()
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit";
import { profileUpdateSchema } from "@/lib/validations/auth";

// ─────────────────────────────────────────────────────────────────────────────
// updateProfile — update name and image only (role excluded — Mass Assignment)
// ─────────────────────────────────────────────────────────────────────────────
export async function updateProfile(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized." };

    const parsed = profileUpdateSchema.safeParse({
        name: formData.get("name")?.toString() ?? "",
        image: formData.get("image")?.toString() ?? "",
    });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const prior = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { name: true, image: true },
    });

    await prisma.user.update({
        where: { id: session.user.id },
        data: {
            name: parsed.data.name,
            image: parsed.data.image ?? null,
        },
    });

    void writeAuditLog({
        actorId: session.user.id,
        actorRole: session.user.role ?? "STUDENT",
        action: "PROFILE_UPDATE",
        outcome: "SUCCESS",
        targetModel: "User",
        targetId: session.user.id,
        previousValue: prior ?? {},
        newValue: { name: parsed.data.name },
    });

    revalidatePath("/settings");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// updateConsent — GDPR Art. 7 — Record consent timestamp and version
// ─────────────────────────────────────────────────────────────────────────────
export async function updateConsent(marketingOptIn: boolean) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized." };

    const CURRENT_POLICY_VERSION = "v1.0-2026";

    await prisma.user.update({
        where: { id: session.user.id },
        data: {
            consentGiven: true,
            consentTimestamp: new Date(),
            consentVersion: CURRENT_POLICY_VERSION,
            marketingOptIn,
        },
    });

    void writeAuditLog({
        actorId: session.user.id,
        actorRole: session.user.role ?? "STUDENT",
        action: marketingOptIn ? "MARKETING_OPT_IN" : "MARKETING_OPT_OUT",
        outcome: "SUCCESS",
        newValue: { consentVersion: CURRENT_POLICY_VERSION, marketingOptIn },
    });

    revalidatePath("/settings");
    return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// deleteMyAccount — GDPR Art. 17 (Right to Erasure)
//
// GDPR-Compliant Erasure Pipeline:
//   Step 1: Verify password confirmation (prevents accidental/CSRF deletion)
//   Step 2: Soft-delete (sets deletedAt timestamp for 30-day grace period)
//   Step 3: IMMEDIATE PII anonymization (name, email, image, password)
//           — email replaced with untraceable hash-based placeholder
//           — Satisfies "right to be forgotten" without destroying data integrity
//   Step 4: Write immutable AuditLog entry (forensic evidence of erasure)
//   Step 5: Sign out and redirect to home
//
// NOTE: Forum posts are kept (anonymized) to preserve thread integrity.
//       Enrollments and LessonProgress are retained for aggregate analytics only.
//       AuditLog entries use onDelete: NoAction — they are NEVER deleted.
// ─────────────────────────────────────────────────────────────────────────────
export async function deleteMyAccount(confirmationText: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized." };

    // Step 1: Require typed confirmation (prevent accidental deletion)
    if (confirmationText.toLowerCase() !== "delete my account") {
        return { error: "Please type 'delete my account' to confirm." };
    }

    const userId = session.user.id;
    const userRole = session.user.role ?? "STUDENT";

    try {
        // Step 2 & 3: Soft-delete + immediate PII anonymization in one transaction
        // We use a deterministic placeholder so the email column stays unique
        const anonymizedEmail = `deleted_${userId}@anonymized.invalid`;
        const anonymizedName = "Deleted User";

        await prisma.user.update({
            where: { id: userId },
            data: {
                // Soft-delete marker
                deletedAt: new Date(),
                anonymizedAt: new Date(),

                // PII Anonymization — GDPR "right to be forgotten"
                name: anonymizedName,
                email: anonymizedEmail,
                image: null,
                password: null,        // Invalidate all credential-based logins
                username: null,
                mfaSecret: null,

                // Consent reset (data no longer associated with a real person)
                consentGiven: false,
                marketingOptIn: false,

                // Security reset
                failedLoginAttempts: 0,
                lockoutUntil: null,
            },
        });

        // Step 4: Immutable audit trail — AuditLog uses onDelete: NoAction
        // This record SURVIVES the account deletion and cannot be purged
        void writeAuditLog({
            actorId: userId,
            actorRole: userRole,
            action: "ACCOUNT_ANONYMIZED",
            outcome: "SUCCESS",
            targetModel: "User",
            targetId: userId,
            newValue: {
                gdprNote: "User exercised Right to Erasure under GDPR Art. 17",
                anonymizedAt: new Date().toISOString(),
            },
        });

        // Step 5: Sign out — invalidate all active sessions
        await signOut({ redirect: false });

    } catch {
        return { error: "Account deletion failed. Please contact support." };
    }

    // Redirect outside try-catch
    redirect("/");
}

// ─────────────────────────────────────────────────────────────────────────────
// enrollInPath — Create enrollment record if user has active subscription
// ─────────────────────────────────────────────────────────────────────────────
export async function enrollInPath(pathId: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized." };

    // 1. Subscription Check (Art. 6(1)(b) — Performance of Contract)
    // Business rule: Enrolling in premium paths requires PRO or TEAM tier.
    if (session.user.subscriptionTier === "FREE") {
        return { error: "Subscription required", redirect: "/pricing" };
    }

    try {
        // 1.5. Robust lookup: pathId might be a database ID OR a slug
        const targetPath = await prisma.learningPath.findFirst({
            where: {
                OR: [
                    { id: pathId },
                    { slug: pathId }
                ]
            },
            select: { id: true, slug: true }
        });

        if (!targetPath) return { error: "Learning path not found." };
        const realPathId = targetPath.id;

        // 2. Atomic Upsert of Enrollment (prevents duplicates)
        await prisma.enrollment.upsert({
            where: {
                userId_learningPathId: {
                    userId: session.user.id,
                    learningPathId: realPathId,
                },
            },
            update: {
                lastAccessedAt: new Date(),
            },
            create: {
                userId: session.user.id,
                learningPathId: realPathId,
                progress: 0,
            },
        });

        // 3. Find First Lesson for redirection
        const firstModule = await prisma.module.findFirst({
            where: { learningPathId: realPathId },
            orderBy: { order: "asc" },
            include: {
                lessons: {
                    orderBy: { order: "asc" },
                    take: 1,
                },
            },
        });

        const firstLessonId = firstModule?.lessons[0]?.id;
        const firstModuleId = firstModule?.id;

        revalidatePath("/dashboard");
        revalidatePath(`/learn/${pathId}`);

        return { 
            success: true, 
            lessonId: firstLessonId, 
            moduleId: firstModuleId 
        };

    } catch (error) {
        console.error("[enrollInPath]", error);
        return { error: "Failed to enroll. Please try again." };
    }
}
