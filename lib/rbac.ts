/**
 * lib/rbac.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Role-Based Access Control (RBAC) — Single Source of Truth
 *
 * Role Hierarchy (highest → lowest privilege):
 *   SUPER_ADMIN  → Full system access. Can manage users, roles, delete records.
 *   CONTENT_ADMIN → Can create/edit/publish content. Cannot manage users or roles.
 *   STUDENT      → Can only access their own learning data.
 *
 * GRC Compliance: SOC 2 CC6 (Logical Access Controls), NIST AC-3 (Access Enforcement)
 * ─────────────────────────────────────────────────────────────────────────────
 */

// All valid roles in the system — update schema.prisma comment if adding new ones
export const ROLES = {
    SUPER_ADMIN: "SUPER_ADMIN",
    CONTENT_ADMIN: "CONTENT_ADMIN",
    STUDENT: "STUDENT",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

// ─── Role Predicate Helpers ──────────────────────────────────────────────────

/** Full admin access — user management, role assignment, hard deletes */
export function isSuperAdmin(role: string | undefined | null): boolean {
    return role === ROLES.SUPER_ADMIN;
}

/** Content management — courses, articles, lessons. Cannot touch users/roles. */
export function isContentAdmin(role: string | undefined | null): boolean {
    return role === ROLES.CONTENT_ADMIN || role === ROLES.SUPER_ADMIN;
}

/** Any admin-level access — can enter /core-panel */
export function isAnyAdmin(role: string | undefined | null): boolean {
    return role === ROLES.SUPER_ADMIN || role === ROLES.CONTENT_ADMIN;
}

/** Standard authenticated student */
export function isStudent(role: string | undefined | null): boolean {
    return role === ROLES.STUDENT;
}

// ─── Permission Matrix ────────────────────────────────────────────────────────

export const PERMISSIONS = {
    // Content Management
    CREATE_CONTENT: [ROLES.SUPER_ADMIN, ROLES.CONTENT_ADMIN],
    PUBLISH_CONTENT: [ROLES.SUPER_ADMIN, ROLES.CONTENT_ADMIN],
    DELETE_CONTENT: [ROLES.SUPER_ADMIN],

    // User Management
    VIEW_USERS: [ROLES.SUPER_ADMIN],
    MANAGE_USERS: [ROLES.SUPER_ADMIN],
    ASSIGN_ROLES: [ROLES.SUPER_ADMIN],

    // Analytics & Logs
    VIEW_AUDIT_LOGS: [ROLES.SUPER_ADMIN],
    VIEW_ANALYTICS: [ROLES.SUPER_ADMIN, ROLES.CONTENT_ADMIN],

    // Forum moderation
    DELETE_ANY_POST: [ROLES.SUPER_ADMIN, ROLES.CONTENT_ADMIN],
} as const;

/**
 * Check if a role has a specific permission.
 * Use this in Server Actions for fine-grained checks.
 * @example hasPermission(session.user.role, "CREATE_CONTENT")
 */
export function hasPermission(
    role: string | undefined | null,
    permission: keyof typeof PERMISSIONS,
): boolean {
    if (!role) return false;
    return (PERMISSIONS[permission] as readonly string[]).includes(role);
}

// ─── Server Action Guards ─────────────────────────────────────────────────────

import { auth } from "@/auth";

/**
 * requireRole — Server Action gatekeeper (THROWING variant).
 * Use this when the caller lets the error boundary handle the failure.
 * Returns the full session so callers don't need to re-call auth().
 */
export async function requireRole(check: "isSuperAdmin" | "isContentAdmin" | "isAnyAdmin") {
    const session = await auth();
    const role = session?.user?.role;

    const allowed = {
        isSuperAdmin: isSuperAdmin(role),
        isContentAdmin: isContentAdmin(role),
        isAnyAdmin: isAnyAdmin(role),
    }[check];

    if (!session?.user?.id || !allowed) {
        throw new Error("Unauthorized: Insufficient privileges.");
    }

    return session;
}

/**
 * requireRoleSafe — Server Action gatekeeper (NON-THROWING variant).
 * Returns { session, error } instead of throwing. Use in Server Actions
 * that return structured { error } responses so the client can display
 * a message without hitting the error boundary.
 *
 * @example
 *   const { session, error } = await requireRoleSafe("isContentAdmin");
 *   if (error) return { error };
 */
export async function requireRoleSafe(check: "isSuperAdmin" | "isContentAdmin" | "isAnyAdmin") {
    try {
        const session = await requireRole(check);
        return { session, error: null };
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unauthorized.";
        const isExpired = message.includes("Insufficient privileges");
        return {
            session: null,
            error: isExpired ? "Session expired. Please sign in again." : message,
        };
    }
}
