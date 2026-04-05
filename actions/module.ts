"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/rbac";
import { moduleSchema } from "@/lib/validations/content";
import DOMPurify from "isomorphic-dompurify";


const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true },
        ALLOW_DATA_ATTR: true,
        ALLOWED_TAGS: ["b", "i", "em", "strong", "a", "p", "br", "ul", "ol", "li", "code", "pre", "h1", "h2", "h3", "h4", "img", "iframe"],
        ALLOWED_ATTR: ["href", "target", "rel", "class", "src", "alt", "allow", "allowfullscreen", "frameborder", "scrolling", "style", "width", "height"],
        ALLOWED_CSS_PROPS: ['float', 'display', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'width', 'height', 'color', 'background-color', 'text-align'],
        ADD_DATA_URI_TAGS: ['img', 'iframe']
    } as any).toString();
};

function handlePrismaError(error: unknown, context: string): never {
    const prismaError = error as { code?: string };
    if (prismaError.code === "P2002") {
        throw new Error("A duplicate entry already exists. Please use a unique value.");
    }
    if (prismaError.code === "P2003") {
        throw new Error("Referenced resource does not exist or has been deleted.");
    }
    if (prismaError.code === "P2025") {
        throw new Error("The record you tried to update or delete was not found.");
    }
    console.error(`[DB Error] ${context}:`, error);
    throw new Error("An internal server error occurred. Please try again.");
}

// ─────────────────────────────────────────────────────────────────────────────
// createModule — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createModule(formData: FormData) {
    const session = await requireRole("isContentAdmin");

    const rawData = {
        title: formData.get("title")?.toString() ?? "",
        description: formData.get("description")?.toString() ?? "",
        learningPathId: formData.get("learningPathId")?.toString() ?? "",
        order: Number(formData.get("order")),
        requestId: formData.get("requestId")?.toString() || crypto.randomUUID(),
    };


    const parsed = moduleSchema.safeParse(rawData);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const data = parsed.data;

    const cleanDescription = data.description ? sanitizeHtml(data.description) : "";

    // Zero-Trust: verify parent exists
    const learningPath = await prisma.learningPath.findUnique({
        where: { id: data.learningPathId },
        select: { id: true, title: true },
    });
    if (!learningPath) throw new Error("Invalid course: Learning Path does not exist.");

    try {
        const mod = await prisma.$transaction(async (tx) => {
            const newMod = await tx.module.create({
                data: {
                    title: data.title,
                    description: cleanDescription || null,
                    order: data.order,
                    learningPathId: data.learningPathId,
                },
            });

            await tx.auditLog.create({
                data: {
                    actorId: session.user.id!,
                    actorRole: session.user.role!,
                    action: "CREATE",
                    targetModel: "Module",
                    targetId: newMod.id,
                    newValue: JSON.stringify({ title: data.title, order: data.order, learningPathId: data.learningPathId }),
                    outcome: "SUCCESS",
                }
            });

            return newMod;
        });

        revalidatePath(`/core-panel/courses/${data.learningPathId}/edit`);
        revalidatePath(`/core-panel/courses/${data.learningPathId}`);
        return { success: true, data: mod };
    } catch (error: unknown) {
        return handlePrismaError(error, "createModule");
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// updateModule — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function updateModule(id: string, formData: FormData) {
    const session = await requireRole("isContentAdmin");

    if (!id) throw new Error("Module ID is required for updating.");

    const rawData = {
        title: formData.get("title")?.toString() ?? "",
        description: formData.get("description")?.toString() ?? "",
        learningPathId: formData.get("learningPathId")?.toString() ?? "",
        order: Number(formData.get("order")),
    };

    const parsed = moduleSchema.safeParse(rawData);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const data = parsed.data;

    const cleanDescription = data.description ? sanitizeHtml(data.description) : "";

    try {
        const existing = await prisma.module.findUnique({
            where: { id },
            select: { id: true, title: true, order: true, learningPathId: true },
        });

        if (!existing) {
            throw new Error("P2025: The module you tried to update was not found.");
        }

        if (existing.learningPathId !== data.learningPathId) {
            const learningPath = await prisma.learningPath.findUnique({
                where: { id: data.learningPathId },
                select: { id: true },
            });
            if (!learningPath) throw new Error("Invalid course: Learning Path does not exist.");
        }

        const mod = await prisma.$transaction(async (tx) => {
            const updatedMod = await tx.module.update({
                where: { id },
                data: {
                    title: data.title,
                    description: cleanDescription || null,
                    order: data.order,
                    learningPathId: data.learningPathId,
                },
            });

            await tx.auditLog.create({
                data: {
                    actorId: session.user.id!,
                    actorRole: session.user.role!,
                    action: "UPDATE",
                    targetModel: "Module",
                    targetId: id,
                    previousValue: JSON.stringify({ title: existing.title, order: existing.order, learningPathId: existing.learningPathId }),
                    newValue: JSON.stringify({ title: data.title, order: data.order, learningPathId: data.learningPathId }),
                    outcome: "SUCCESS",
                },
            });

            return updatedMod;
        });

        revalidatePath(`/core-panel/courses/${data.learningPathId}/edit`);
        revalidatePath(`/core-panel/courses/${data.learningPathId}`);
        return { success: true, data: mod };
    } catch (error: unknown) {
        return handlePrismaError(error, "updateModule");
    }
}
