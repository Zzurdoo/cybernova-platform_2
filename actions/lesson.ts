"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/rbac";
import { lessonSchema } from "@/lib/validations/content";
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
// createLesson — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createLesson(formData: FormData) {
    const session = await requireRole("isContentAdmin");

    const rawData = {
        title: formData.get("title")?.toString() ?? "",
        type: formData.get("type")?.toString().toUpperCase() ?? "",
        content: formData.get("content")?.toString() ?? "",
        videoUrl: formData.get("videoUrl")?.toString() ?? "",
        labFileUrl: formData.get("labFileUrl")?.toString() ?? "",
        moduleId: formData.get("moduleId")?.toString() ?? "",
        order: Number(formData.get("order")),
        requestId: formData.get("requestId")?.toString() || crypto.randomUUID(),
    };

    const parsed = lessonSchema.safeParse(rawData);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const data = parsed.data;

    const cleanContent = data.content ? sanitizeHtml(data.content) : "";

    // Zero-Trust: verify parent module exists
    const parentModule = await prisma.module.findUnique({
        where: { id: data.moduleId },
        select: { id: true, learningPathId: true },
    });
    if (!parentModule) throw new Error("Invalid module: Parent Module does not exist.");

    try {
        const lesson = await prisma.$transaction(async (tx) => {
            const newLesson = await tx.lesson.create({
                data: {
                    title: data.title,
                    type: data.type,
                    content: cleanContent || null,
                    videoUrl: data.videoUrl || null,
                    labFileUrl: data.labFileUrl || null,
                    order: data.order,
                    moduleId: data.moduleId,
                },
            });

            await tx.auditLog.create({
                data: {
                    actorId: session.user.id!,
                    actorRole: session.user.role!,
                    action: "CREATE",
                    targetModel: "Lesson",
                    targetId: newLesson.id,
                    newValue: JSON.stringify({
                        title: data.title,
                        type: data.type,
                        order: data.order,
                        moduleId: data.moduleId
                    }),
                    outcome: "SUCCESS",
                }
            });

            return newLesson;
        });

        // Revalidate course edit page to reflect new data
        revalidatePath(`/core-panel/courses/${parentModule.learningPathId}/edit`);
        revalidatePath(`/core-panel/courses/${parentModule.learningPathId}`);
        return { success: true, data: lesson };
    } catch (error: unknown) {
        return handlePrismaError(error, "createLesson");
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// updateLesson — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function updateLesson(id: string, formData: FormData) {
    const session = await requireRole("isContentAdmin");

    const rawData = {
        title: formData.get("title")?.toString() ?? "",
        type: formData.get("type")?.toString().toUpperCase() ?? "",
        content: formData.get("content")?.toString() ?? "",
        videoUrl: formData.get("videoUrl")?.toString() ?? "",
        labFileUrl: formData.get("labFileUrl")?.toString() ?? "",
        moduleId: formData.get("moduleId")?.toString() ?? "",
        order: Number(formData.get("order")),
        requestId: formData.get("requestId")?.toString() || crypto.randomUUID(),
    };

    const parsed = lessonSchema.safeParse(rawData);
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const data = parsed.data;

    const cleanContent = data.content ? sanitizeHtml(data.content) : "";

    // Zero-Trust: verify parent module exists
    const parentModule = await prisma.module.findUnique({
        where: { id: data.moduleId },
        select: { id: true, learningPathId: true },
    });
    if (!parentModule) throw new Error("Invalid module: Parent Module does not exist.");

    try {
        const lesson = await prisma.$transaction(async (tx) => {
            const existingLesson = await tx.lesson.findUnique({ where: { id } });
            if (!existingLesson) throw new Error("Lesson not found.");

            const updatedLesson = await tx.lesson.update({
                where: { id },
                data: {
                    title: data.title,
                    type: data.type,
                    content: cleanContent || null,
                    videoUrl: data.videoUrl || null,
                    labFileUrl: data.labFileUrl || null,
                    order: data.order,
                    moduleId: data.moduleId,
                },
            });

            await tx.auditLog.create({
                data: {
                    actorId: session.user.id!,
                    actorRole: session.user.role!,
                    action: "UPDATE",
                    targetModel: "Lesson",
                    targetId: id,
                    previousValue: JSON.stringify({
                        title: existingLesson.title,
                        type: existingLesson.type,
                        order: existingLesson.order,
                        moduleId: existingLesson.moduleId,
                    }),
                    newValue: JSON.stringify({
                        title: updatedLesson.title,
                        type: updatedLesson.type,
                        order: updatedLesson.order,
                        moduleId: updatedLesson.moduleId,
                    }),
                    outcome: "SUCCESS",
                }
            });

            return updatedLesson;
        });

        // Revalidate course edit page to reflect new data
        revalidatePath(`/core-panel/courses/${parentModule.learningPathId}/edit`);
        revalidatePath(`/core-panel/courses/${parentModule.learningPathId}`);
        return { success: true, data: lesson };
    } catch (error: unknown) {
        return handlePrismaError(error, "updateLesson");
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// deleteLesson — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function deleteLesson(id: string) {
    const session = await requireRole("isContentAdmin");

    try {
        const lesson = await prisma.$transaction(async (tx) => {
            const existingLesson = await tx.lesson.findUnique({
                where: { id },
                include: { module: { select: { learningPathId: true } } },
            });
            if (!existingLesson) throw new Error("Lesson not found.");

            // 1. Delete associated Quiz Questions & Answers recursively
            if (existingLesson.type === "QUIZ") {
                const questions = await tx.question.findMany({ where: { lessonId: id } });
                for (const q of questions) {
                    await tx.answer.deleteMany({ where: { questionId: q.id } });
                }
                await tx.question.deleteMany({ where: { lessonId: id } });
            }

            // 2. Delete progress records
            await tx.lessonProgress.deleteMany({ where: { lessonId: id } });

            // 3. Delete the lesson itself
            const deleted = await tx.lesson.delete({ where: { id } });

            await tx.auditLog.create({
                data: {
                    actorId: session.user.id!,
                    actorRole: session.user.role!,
                    action: "DELETE",
                    targetModel: "Lesson",
                    targetId: id,
                    previousValue: JSON.stringify({
                        title: existingLesson.title,
                        type: existingLesson.type,
                        moduleId: existingLesson.moduleId,
                    }),
                    outcome: "SUCCESS",
                }
            });

            return { deleted, pathId: existingLesson.module.learningPathId };
        });

        // Revalidate course edit page and course view
        if (lesson.pathId) {
            revalidatePath(`/core-panel/courses/${lesson.pathId}/edit`);
            revalidatePath(`/core-panel/courses/${lesson.pathId}`);
        }
        revalidatePath(`/core-panel/modules/${lesson.deleted.moduleId}`);
        
        return { success: true };
    } catch (error: unknown) {
        return handlePrismaError(error, "deleteLesson");
    }
}
