"use server";

import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateUserRole(userId: string, newRole: string) {
    // 1. Verify Caller is SUPER_ADMIN
    const actor = await requireRole("isSuperAdmin");

    // 2. Prevent the super admin from accidentally demoting themselves
    if (actor.user.id === userId) {
        throw new Error("You cannot change your own role.");
    }

    // 3. Fetch the target user so we can snapshot `previousValue`
    const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, email: true },
    });

    if (!targetUser) throw new Error("User not found");

    // 4. Atomically update the role & append to AuditLog
    await prisma.$transaction([
        prisma.user.update({
            where: { id: userId },
            data: { role: newRole },
        }),
        prisma.auditLog.create({
            data: {
                actorId: actor.user.id,
                actorRole: actor.user.role,
                action: "UPDATED_USER_ROLE",
                targetModel: "User",
                targetId: userId,
                previousValue: JSON.stringify({ role: targetUser.role }),
                newValue: JSON.stringify({ role: newRole }),
                outcome: "SUCCESS"
            }
        })
    ]);

    revalidatePath("/core-panel/users");
    revalidatePath(`/core-panel/users/${userId}`);
    revalidatePath("/core-panel/analytics");
}

export async function toggleUserSuspension(userId: string, isSuspended: boolean) {
    // 1. Verify Caller is SUPER_ADMIN (or at least CONTENT_ADMIN if permitted, we'll enforce SUPER_ADMIN for account locking)
    const actor = await requireRole("isSuperAdmin");

    if (actor.user.id === userId) {
        throw new Error("You cannot suspend yourself.");
    }

    const targetUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, isSuspended: true, email: true },
    });

    if (!targetUser) throw new Error("User not found");

    // 2. Atomically toggle the suspension state & log the intervention
    await prisma.$transaction([
        prisma.user.update({
            where: { id: userId },
            data: { isSuspended },
        }),
        prisma.auditLog.create({
            data: {
                actorId: actor.user.id,
                actorRole: actor.user.role,
                action: "TOGGLED_USER_SUSPENSION",
                targetModel: "User",
                targetId: userId,
                previousValue: JSON.stringify({ isSuspended: targetUser.isSuspended }),
                newValue: JSON.stringify({ isSuspended }),
                outcome: "SUCCESS",
                failureReason: isSuspended ? "Account Locked by Admin" : "Account Unlocked by Admin"
            }
        })
    ]);

    revalidatePath("/core-panel/users");
    revalidatePath(`/core-panel/users/${userId}`);
    revalidatePath("/core-panel/analytics");
}
