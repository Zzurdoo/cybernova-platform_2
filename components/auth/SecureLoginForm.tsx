"use client";

// ─────────────────────────────────────────────────────────────────────────────
// SecureLoginForm
// Demonstrates the complete Zero Trust client-side wiring:
//   - useForm from react-hook-form
//   - zodResolver binds the Zod schema for client-side validation
//   - Form is validated BEFORE the Server Action is called
//   - Type-safe via LoginSchemaType
//
// Usage: Drop into /app/login/page.tsx or /app/admin-login/page.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { loginSchema, type LoginSchemaType } from "@/lib/validations/auth";
import { loginUser } from "@/actions/auth";

export function SecureLoginForm({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
    const [serverError, setServerError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginSchemaType>({
        resolver: zodResolver(loginSchema), // ← Zod schema bound here
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = (data: LoginSchemaType) => {
        setServerError(null);
        startTransition(async () => {
            const formData = new FormData();
            formData.append("email", data.email);
            formData.append("password", data.password);

            const result = await loginUser(formData);
            if (result?.error) {
                setServerError(result.error);
            } else {
                window.location.href = redirectTo;
            }
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="you@example.com"
                />
                {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                )}
            </div>

            <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    {...register("password")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="••••••••"
                />
                {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                )}
            </div>

            {/* Server-side error display — shown after submit */}
            {serverError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-md">
                    {serverError}
                </div>
            )}

            <button
                type="submit"
                disabled={isPending}
                className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-md transition-all disabled:opacity-60"
            >
                {isPending ? "Signing in..." : "Sign In"}
            </button>
        </form>
    );
}
