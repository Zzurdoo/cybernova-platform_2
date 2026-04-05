import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// PASSWORD COMPLEXITY RULE
// Enforces OWASP password policy:
//   • Minimum 8 characters
//   • At least 1 uppercase letter
//   • At least 1 number
//   • At least 1 special character
// ─────────────────────────────────────────────────────────────────────────────
const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(128, "Password cannot exceed 128 characters.")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .regex(/[0-9]/, "Password must contain at least one number.")
    .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character (e.g. !@#$%).",
    );

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN SCHEMA (Student + Admin)
// Both /login and /admin-login pages share this schema.
// ─────────────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
    email: z
        .string()
        .email("Please enter a valid email address.")
        .toLowerCase()
        .trim(),
    password: z
        .string()
        .min(1, "Password is required.")
        .max(128, "Password too long."),
});

export type LoginSchemaType = z.infer<typeof loginSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRATION SCHEMA
// SECURITY: Only allows name, email, password, confirmPassword.
// The `role` field is DELIBERATELY EXCLUDED to prevent Mass Assignment.
// Role defaults to STUDENT server-side — always.
// ─────────────────────────────────────────────────────────────────────────────
export const registerSchema = z
    .object({
        name: z
            .string()
            .min(2, "Name must be at least 2 characters.")
            .max(60, "Name cannot exceed 60 characters.")
            .trim()
            .regex(
                /^[a-zA-ZÀ-ÿ\s'-]+$/,
                "Name can only contain letters, spaces, hyphens, and apostrophes.",
            ),
        email: z
            .string()
            .email("Please enter a valid email address.")
            .toLowerCase()
            .trim(),
        password: passwordSchema,
        confirmPassword: z.string().min(1, "Please confirm your password."),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"],
    });

export type RegisterSchemaType = z.infer<typeof registerSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// PROFILE UPDATE SCHEMA
// SECURITY: Only name and image are mutable by the user.
// role, xp, badges, streak are unconditionally excluded.
// ─────────────────────────────────────────────────────────────────────────────
export const profileUpdateSchema = z.object({
    name: z
        .string()
        .min(2, "Name must be at least 2 characters.")
        .max(60, "Name cannot exceed 60 characters.")
        .trim(),
    image: z
        .union([
            z
                .string()
                .url("Must be a valid image URL.")
                .max(500, "Image URL too long."),
            z.literal(""),
        ])
        .optional(),
});

export type ProfileUpdateSchemaType = z.infer<typeof profileUpdateSchema>;
