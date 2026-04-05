import { z } from "zod";

// Base schemas for common reusable fields
const baseTitle = z
  .string()
  .min(3, "Title must be at least 3 characters long.")
  .max(100, "Title cannot exceed 100 characters.")
  .trim();

const baseSlug = z
  .string()
  .min(3, "Slug must be at least 3 characters")
  .max(100, "Slug cannot exceed 100 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens.",
  )
  .trim();

// 1. Learning Path Validation
export const learningPathSchema = z.object({
  title: baseTitle,
  slug: baseSlug,
  description: z
    .string()
    .max(5000, "Description cannot exceed 5000 characters.")
    .optional()
    .or(z.literal("")),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  published: z.boolean(), // Reality Check Fix 3: Published toggle (strict bool)
  requestId: z.string().uuid("Invalid request ID"), // Reality Check Fix 2: Idempotency
  image: z
    .union([z.string().url("Must be a valid URL.").max(500), z.literal("")])
    .optional(),
});

// 2. Module Validation
export const moduleSchema = z.object({
  title: baseTitle,
  description: z
    .string()
    .max(5000, "Description cannot exceed 5000 characters.")
    .optional()
    .or(z.literal("")),
  learningPathId: z.string().cuid("Invalid Course ID (must be a valid CUID)."),
  order: z.number().int().positive("Order must be a positive integer."),
  requestId: z.string().uuid("Invalid request ID").optional(), // Idempotency
});

// 3. Lesson/Lab Validation
const baseLesson = z.object({
  title: baseTitle,
  moduleId: z.string().cuid("Invalid Module ID (must be a valid CUID)."),
  order: z.number().int().positive("Order must be a positive integer."),
  requestId: z.string().uuid("Invalid request ID").optional(),
});

export const lessonSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("TEXT"),
    content: z.string().min(1, "Content is required for TEXT lessons.").max(15000000, "Content cannot exceed 15MB."),
    videoUrl: z.string().optional().or(z.literal("")),
    labFileUrl: z.string().optional().or(z.literal("")),
  }).merge(baseLesson),
  z.object({
    type: z.literal("VIDEO"),
    content: z.string().max(15000000).optional().or(z.literal("")),
    videoUrl: z.string().url("Must be a valid Video URL.").max(500),
    labFileUrl: z.string().optional().or(z.literal("")),
  }).merge(baseLesson),
  z.object({
    type: z.literal("LAB"),
    content: z.string().min(1, "Lab instructions are required.").max(15000000, "Content cannot exceed 15MB."),
    videoUrl: z.string().max(500).optional().or(z.literal("")),
    labFileUrl: z.string().url("Must be a valid Lab File URL.").max(500),
  }).merge(baseLesson),
  z.object({
    type: z.literal("QUIZ"),
    content: z.string().max(15000000).optional().or(z.literal("")),
    videoUrl: z.string().max(500).optional().or(z.literal("")),
    labFileUrl: z.string().optional().or(z.literal("")),
  }).merge(baseLesson),
]);

// 4. Quiz Validation
export const quizSchema = z.object({
  title: baseTitle,
  moduleId: z.string().cuid("Invalid Module ID (must be a valid CUID)."),
});

// 5. Article (Blog) Validation
export const articleSchema = z.object({
  title: baseTitle,
  slug: baseSlug,
  content: z
    .string()
    .min(10, "Article content must be at least 10 characters long.")
    .max(15000000, "Article exceeds maximum length limit."),
  published: z.preprocess((val) => val === "true" || val === true, z.boolean()),
});
