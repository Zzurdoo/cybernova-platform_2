"use server";

import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
// @ts-ignore
import DOMPurify from "isomorphic-dompurify";
import {
  learningPathSchema,
  moduleSchema,
  lessonSchema,
  quizSchema,
  articleSchema,
} from "@/lib/validations/content";
import { audit } from "@/lib/audit";

// ─────────────────────────────────────────────────────────────────────────────
// Centralized HTML Sanitizer — EC-03 XSS Fix
// Strips all event handlers, dangerous tags, AND javascript:/data: hrefs.
// FORBID_ATTR alone does not block protocol-based XSS vectors.
// ─────────────────────────────────────────────────────────────────────────────
const SANITIZE_OPTIONS = {
  USE_PROFILES: { html: true },
  FORBID_TAGS: ["script", "object", "embed", "form", "base"],
  FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus", "onblur", "action"],
  ADD_ATTR: ["style", "class", "width", "height"],
  ADD_DATA_URI_TAGS: ["img", "iframe"],
};

/**
 * sanitizeHtml — Apply DOMPurify with a post-sanitize hook to block
 * javascript:/data: protocol URLs in href and src attributes.
 * This catches polyglot XSS that survives attribute-level blocklists.
 */
function sanitizeHtml(dirty: string): string {
  // Register hook once per call (isomorphic-dompurify is stateful)
  DOMPurify.addHook("afterSanitizeAttributes", (node: Element) => {
    // Strip javascript: and data: protocols from href / src / action
    for (const attr of ["href", "src", "action", "xlink:href"]) {
      if (node.hasAttribute(attr)) {
        const val = node.getAttribute(attr) ?? "";
        // Explicitly allow data:image/ for Base64 image embeds, block javascript/vbscript manually if needed
        if (/^(javascript|vbscript):/i.test(val.trim())) {
          node.removeAttribute(attr);
        } else if (/^data:/i.test(val.trim()) && !val.trim().startsWith("data:image/")) {
          // Block non-image data URIs (e.g. data:text/html)
          node.removeAttribute(attr);
        }
      }
    }
  });

  const clean = (DOMPurify.sanitize(dirty, {
    ...SANITIZE_OPTIONS,
    ALLOW_DATA_ATTR: true,
    ALLOWED_CSS_PROPS: ['float', 'display', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'width', 'height', 'color', 'background-color', 'text-align'],
  } as any) as any).toString();
  DOMPurify.removeAllHooks();
  return clean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared Prisma Error Sanitizer
// Translates raw Prisma error codes into safe, generic messages.
// Prevents DB schema/table/constraint names from leaking to the client.
// ─────────────────────────────────────────────────────────────────────────────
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
// createLearningPath — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createLearningPath(formData: FormData) {
  // 1. RBAC Check: Ensure the user is allowed to perform this action.
  const session = await requireRole("isContentAdmin");

  // Extract Request ID for idempotency immediately
  const requestId = formData.get("requestId")?.toString() || "";

  const rawData = {
    title: formData.get("title")?.toString() ?? "",
    slug: formData.get("slug")?.toString() ?? "",
    description: formData.get("description")?.toString() ?? "",
    level: formData.get("level")?.toString() ?? "Beginner",
    image: formData.get("image")?.toString() ?? "",
    published: formData.get("published") === "true", // Handle checkbox/boolean
    requestId: requestId,
  };

  // 2. Schema Validation (Zero Trust)
  const parsed = learningPathSchema.safeParse(rawData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const data = parsed.data;

  // 3. Sanitization (DOMPurify)
  // Ensures any markdown/html inserted into the description is stripped of malicious vectors
  const cleanDescription = data.description ? sanitizeHtml(data.description) : "";

  try {
    // 4. Idempotency & Collision Check
    // If a request with this requestId already exists (or slug), abort.
    /* Note: We rely on Prisma to catch duplicate slugs via the unique constraint, 
       but for idempotency (e.g. network retry), we would ideally check a cache or a 
       dedicated `requestLogs` table. Since we don't have a `requestId` column on LearningPath,
       the standard Prisma P2002 error will protect against duplicate slugs automatically.
    */

    // 5. The $transaction (Atomic Write + Audit)
    // We execute the course creation AND the forensic audit log simultaneously.
    const path = await prisma.$transaction(async (tx) => {
      // a) Create the actual Learning Path
      const newPath = await tx.learningPath.create({
        data: {
          title: data.title,
          slug: data.slug,
          description: cleanDescription || null,
          level: data.level,
          image: data.image || null,
          published: data.published,
        },
      });

      // b) Write the immutable audit log IN THE SAME TRANSACTION
      // If the DB crashes right here, the newPath creation is rolled back.
      await tx.auditLog.create({
        data: {
          actorId: session.user.id!,
          actorRole: session.user.role!,
          action: "CREATE",
          targetModel: "LearningPath",
          targetId: newPath.id,
          newValue: JSON.stringify({ title: data.title, slug: data.slug, published: data.published }),
          outcome: "SUCCESS",
        }
      });

      return newPath;
    });

    // 6. Cache Revalidation
    revalidatePath("/core-panel/courses");

    // Return the safe success payload
    return { success: true, data: path };
  } catch (error: unknown) {
    return handlePrismaError(error, "createLearningPath");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// updateLearningPath — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function updateLearningPath(id: string, formData: FormData) {
  // 1. RBAC Check
  const session = await requireRole("isContentAdmin");

  if (!id) throw new Error("Course ID is required for updating.");

  // Extract payload
  const rawData = {
    title: formData.get("title")?.toString() ?? "",
    slug: formData.get("slug")?.toString() ?? "",
    description: formData.get("description")?.toString() ?? "",
    level: formData.get("level")?.toString() ?? "Beginner",
    image: formData.get("image")?.toString() ?? "",
    published: formData.get("published") === "true",
    requestId: formData.get("requestId")?.toString() || crypto.randomUUID(), // Optional, mostly for create idempotency but required by schema
  };

  // 2. Schema Validation (Zero Trust)
  const parsed = learningPathSchema.safeParse(rawData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const data = parsed.data;

  // 3. Sanitization (DOMPurify)
  const cleanDescription = data.description ? sanitizeHtml(data.description) : "";

  try {
    // 4. Verify existence and ownership (if applicable)
    const existing = await prisma.learningPath.findUnique({
      where: { id },
      select: { id: true, title: true, published: true },
    });

    if (!existing) {
      throw new Error("P2025: The course you tried to update was not found.");
    }

    // 5. Atomic $transaction for Update + AuditLog
    const path = await prisma.$transaction(async (tx) => {
      // a) Update Learning Path
      const updatedPath = await tx.learningPath.update({
        where: { id },
        data: {
          title: data.title,
          slug: data.slug,
          description: cleanDescription || null,
          level: data.level,
          image: data.image || null,
          published: data.published,
        },
      });

      // b) Secure Forensic Audit
      await tx.auditLog.create({
        data: {
          actorId: session.user.id!,
          actorRole: session.user.role!,
          action: "UPDATE",
          targetModel: "LearningPath",
          targetId: id,
          previousValue: JSON.stringify({ title: existing.title, published: existing.published }),
          newValue: JSON.stringify({ title: data.title, slug: data.slug, published: data.published }),
          outcome: "SUCCESS",
        },
      });

      return updatedPath;
    });

    // 6. Cache Purge
    revalidatePath("/core-panel/courses");
    revalidatePath(`/core-panel/courses/${id}`); // Purge specific detail view if it exists
    revalidatePath("/catalog"); // Public catalog

    return { success: true, data: path };
  } catch (error: unknown) {
    return handlePrismaError(error, "updateLearningPath");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// createLesson — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createLesson(formData: FormData) {
  const session = await requireRole("isContentAdmin");

  const rawData = {
    title: formData.get("title")?.toString() ?? "",
    moduleId: formData.get("moduleId")?.toString() ?? "",
    type: formData.get("type")?.toString().toUpperCase() ?? "",
    content: formData.get("content")?.toString() ?? "",
    videoUrl: formData.get("videoUrl")?.toString() ?? "",
    order: Number(formData.get("order")),
  };

  const parsed = lessonSchema.safeParse(rawData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const data = parsed.data;

  // Zero-Trust: verify parent module
  const module = await prisma.module.findUnique({
    where: { id: data.moduleId },
    select: { id: true },
  });
  if (!module) throw new Error("Invalid module: Module does not exist.");

  // DOMPurify XSS sanitization — includes javascript: href protection
  const cleanContent = data.content ? sanitizeHtml(data.content) : "";

  try {
    const lesson = await prisma.lesson.create({
      data: {
        title: data.title,
        moduleId: data.moduleId,
        type: data.type,
        content: cleanContent,
        videoUrl: data.videoUrl ?? null,
        order: data.order,
        xp: 10,
        quiz: formData.get("quizId") ? {
          connect: { id: formData.get("quizId") as string }
        } : undefined,
      },
    });

    void audit.adminCreate(session.user.id!, session.user.role!, "Lesson", lesson.id, { title: data.title, type: data.type });

    revalidatePath(`/core-panel/modules/${data.moduleId}`);
    revalidatePath("/core-panel/labs");
    return { success: true, data: lesson };
  } catch (error: unknown) {
    return handlePrismaError(error, "createLesson");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// createArticle — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createArticle(formData: FormData) {
  const session = await requireRole("isContentAdmin");

  const rawData = {
    title: formData.get("title")?.toString() ?? "",
    slug: formData.get("slug")?.toString() ?? "",
    content: formData.get("content")?.toString() ?? "",
    published: formData.get("published"),
  };

  const parsed = articleSchema.safeParse(rawData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const data = parsed.data;

  if (!session.user.id) throw new Error("Session user ID missing.");

  // DOMPurify XSS sanitization — includes javascript: href protection
  const cleanContent = sanitizeHtml(data.content);

  try {
    const article = await prisma.article.create({
      data: {
        title: data.title,
        slug: data.slug,
        content: cleanContent,
        published: data.published,
        authorId: session.user.id,
      },
    });

    void audit.adminCreate(session.user.id, session.user.role!, "Article", article.id, { title: data.title, slug: data.slug });

    revalidatePath("/core-panel/blog");
    revalidatePath("/blog");
    return { success: true, data: article };
  } catch (error: unknown) {
    return handlePrismaError(error, "createArticle");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// createQuiz — CONTENT_ADMIN or SUPER_ADMIN required
// ─────────────────────────────────────────────────────────────────────────────
export async function createQuiz(formData: FormData) {
  const session = await requireRole("isContentAdmin");

  const rawData = {
    title: formData.get("title")?.toString() ?? "",
    moduleId: formData.get("moduleId")?.toString() ?? "",
  };

  const parsed = quizSchema.safeParse(rawData);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const data = parsed.data;

  // Zero-Trust: verify parent module
  const module = await prisma.module.findUnique({
    where: { id: data.moduleId },
    select: { id: true },
  });
  if (!module) throw new Error("Invalid module: Module does not exist.");

  try {
    const quiz = await prisma.quiz.create({
      data: {
        title: data.title,
        moduleId: data.moduleId,
      },
    });

    void audit.adminCreate(session.user.id!, session.user.role!, "Quiz", quiz.id, { title: data.title });

    revalidatePath("/core-panel/quizzes");
    revalidatePath(`/core-panel/modules/${data.moduleId}`);
    return { success: true, data: quiz };
  } catch (error: unknown) {
    return handlePrismaError(error, "createQuiz");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// deleteUser — SUPER_ADMIN only
// ─────────────────────────────────────────────────────────────────────────────
export async function deleteUser(targetUserId: string) {
  const session = await requireRole("isSuperAdmin");

  // Prevent self-deletion
  if (session.user.id === targetUserId) {
    throw new Error("You cannot delete your own account from the admin panel.");
  }

  try {
    await prisma.user.update({
      where: { id: targetUserId },
      data: { deletedAt: new Date() },
    });

    void import("@/lib/audit").then(({ writeAuditLog }) =>
      writeAuditLog({
        actorId: session.user.id!,
        actorRole: session.user.role!,
        action: "ACCOUNT_DELETED",
        outcome: "SUCCESS",
        targetModel: "User",
        targetId: targetUserId,
      })
    );

    revalidatePath("/core-panel/users");
    return { success: true };
  } catch (error: unknown) {
    return handlePrismaError(error, "deleteUser");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// deleteLearningPath — SUPER_ADMIN only
// Cascades: LessonProgress → Lessons → Modules → Enrollments → LearningPath
// ─────────────────────────────────────────────────────────────────────────────
export async function deleteLearningPath(id: string) {
  const session = await requireRole("isSuperAdmin");

  if (!id) throw new Error("Course ID is required.");

  // Verify the course exists before attempting delete
  const course = await prisma.learningPath.findUnique({
    where: { id },
    select: { id: true, title: true },
  });
  if (!course) throw new Error("Course not found.");

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Delete all LessonProgress records that reference lessons in this course
      await tx.lessonProgress.deleteMany({
        where: { lesson: { module: { learningPathId: id } } },
      });

      // 2. Delete all Lessons inside all Modules of this course
      await tx.lesson.deleteMany({
        where: { module: { learningPathId: id } },
      });

      // 3. Delete all Modules of this course
      await tx.module.deleteMany({
        where: { learningPathId: id },
      });

      // 4. Delete all Enrollments for this course
      await tx.enrollment.deleteMany({
        where: { learningPathId: id },
      });

      // 5. Finally delete the LearningPath itself
      await tx.learningPath.delete({ where: { id } });

      // 6. Immutable audit trail
      await tx.auditLog.create({
        data: {
          actorId: session.user.id!,
          actorRole: session.user.role!,
          action: "DELETED_LEARNINGPATH",
          outcome: "SUCCESS",
          targetModel: "LearningPath",
          targetId: id,
          previousValue: JSON.stringify({ title: course.title }),
        },
      });
    });

    revalidatePath("/core-panel/courses");
    revalidatePath("/learn");
    revalidatePath("/");
    return { success: true };
  } catch (error: unknown) {
    return handlePrismaError(error, "deleteLearningPath");
  }
}

