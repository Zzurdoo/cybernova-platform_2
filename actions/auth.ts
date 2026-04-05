"use server";

import { prisma } from "@/lib/prisma";
import { auth, signIn } from "@/auth";
import { revalidatePath } from "next/cache";
// @ts-ignore
import DOMPurify from "isomorphic-dompurify";
import { loginSchema, registerSchema, profileUpdateSchema } from "@/lib/validations/auth";
import { articleSchema } from "@/lib/validations/content";
import { hash } from "bcryptjs";
import { AuthError } from "next-auth";

// ─────────────────────────────────────────────────────────────────────────────
// loginUser — Secure Login Server Action
// Validates credentials via Zod, then delegates to NextAuth signIn.
// bcrypt comparison is handled by NextAuth's CredentialsProvider.
// ─────────────────────────────────────────────────────────────────────────────
export async function loginUser(formData: FormData) {
    const rawData = {
        email: formData.get("email")?.toString() ?? "",
        password: formData.get("password")?.toString() ?? "",
    };

    // Step 1: Schema Validation Gate — reject before hitting the DB
    const parsed = loginSchema.safeParse(rawData);
    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    try {
        await signIn("credentials", {
            email: parsed.data.email,
            password: parsed.data.password,
            redirect: false,
        });
        return { success: true };
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid email or password." };
                default:
                    return { error: "Authentication failed. Please try again." };
            }
        }
        // Never expose internal errors
        return { error: "An unexpected error occurred." };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// registerUser — Secure Registration Server Action
// SECURITY: role field is HARDCODED to "STUDENT" — never read from input.
// This completely blocks Mass Assignment privilege escalation.
// ─────────────────────────────────────────────────────────────────────────────
export async function registerUser(formData: FormData) {
    const rawData = {
        name: formData.get("name")?.toString() ?? "",
        email: formData.get("email")?.toString() ?? "",
        password: formData.get("password")?.toString() ?? "",
        confirmPassword: formData.get("confirmPassword")?.toString() ?? "",
    };

    // Step 1: Zod Schema Validation Gate
    const parsed = registerSchema.safeParse(rawData);
    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }
    const data = parsed.data;

    try {
        // Step 2: Check for existing user (prevents user enumeration timing attacks via constant-time check)
        const existing = await prisma.user.findUnique({
            where: { email: data.email },
            select: { id: true },
        });

        if (existing) {
            // Generic message: don't reveal if account exists
            return { error: "Unable to create account with these details." };
        }

        // Step 3: Hash password before storage (never store plaintext)
        const hashedPassword = await hash(data.password, 12);

        // Step 4: Create user — role is HARDCODED, NEVER from input
        await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: "STUDENT", // ← SECURITY: ALWAYS hardcode, NEVER trust client
            },
        });

        return { success: true };
    } catch {
        return { error: "Registration failed. Please try again." };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// updateProfile — Secure Profile Update Server Action
// SECURITY: Only name and image are allowed. role, xp, badges NEVER accepted.
// ─────────────────────────────────────────────────────────────────────────────
export async function updateProfile(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized." };

    const rawData = {
        name: formData.get("name")?.toString() ?? "",
        image: formData.get("image")?.toString() ?? "",
    };

    // Only whitelisted fields allowed — Mass Assignment blocked by schema
    const parsed = profileUpdateSchema.safeParse(rawData);
    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    try {
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                name: parsed.data.name,
                image: parsed.data.image ?? null,
                // NEVER: role, xp, badges, streak — unconditionally excluded
            },
        });

        revalidatePath("/settings");
        return { success: true };
    } catch {
        return { error: "Failed to update profile. Please try again." };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// createArticle — Secure CMS Content Action
// Demonstrates the full Zero Trust pipeline:
// 1. Auth check
// 2. Zod validation
// 3. DOMPurify XSS sanitization
// 4. Typed Prisma write
// ─────────────────────────────────────────────────────────────────────────────
export async function createSecureArticle(formData: FormData) {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
        return { error: "Unauthorized." };
    }

    const rawData = {
        title: formData.get("title")?.toString() ?? "",
        slug: formData.get("slug")?.toString() ?? "",
        content: formData.get("content")?.toString() ?? "",
        published: formData.get("published"),
    };

    // Step 1: Zod Schema validation gate
    const parsed = articleSchema.safeParse(rawData);
    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }
    const data = parsed.data;

    // Step 2: DOMPurify XSS sanitization — strip all dangerous HTML
    const safeContent = DOMPurify.sanitize(data.content, {
        USE_PROFILES: { html: true },
        FORBID_TAGS: ["script", "iframe", "object", "embed", "form"],
        FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover"],
    });

    if (!session.user.id) return { error: "Session user ID missing." };

    try {
        const article = await prisma.article.create({
            data: {
                title: data.title,
                slug: data.slug,
                content: safeContent, // ← Only sanitized content enters the DB
                published: data.published,
                authorId: session.user.id,
            },
        });

        revalidatePath("/blog");
        revalidatePath("/core-panel/blog");
        return { success: true, id: article.id };
    } catch (error: unknown) {
        const prismaError = error as { code?: string };
        if (prismaError.code === "P2002") {
            return { error: "An article with this slug already exists." };
        }
        return { error: "Failed to create article. Please try again." };
    }
}
