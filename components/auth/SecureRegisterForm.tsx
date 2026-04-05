"use client";

// ─────────────────────────────────────────────────────────────────────────────
// SecureRegisterForm
// Complete Zero Trust registration form:
//   - Client-side validation via Zod schema (password complexity enforced)
//   - Inline per-field error messages give instant feedback
//   - Server Action called only after client validation passes
//   - Server hardcodes role=STUDENT, completely blocking Mass Assignment
// ─────────────────────────────────────────────────────────────────────────────
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { registerSchema, type RegisterSchemaType } from "@/lib/validations/auth";
import { registerUser } from "@/actions/auth";

export function SecureRegisterForm() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [isPending, startTransition] = useTransition();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterSchemaType>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    });

    const onSubmit = (data: RegisterSchemaType) => {
        setServerError(null);
        startTransition(async () => {
            const formData = new FormData();
            formData.append("name", data.name);
            formData.append("email", data.email);
            formData.append("password", data.password);
            formData.append("confirmPassword", data.confirmPassword);

            const result = await registerUser(formData);
            if (result?.error) {
                setServerError(result.error);
            } else {
                setSuccess(true);
            }
        });
    };

    if (success) {
        return (
            <div className="text-center py-8">
                <h2 className="text-2xl font-bold text-cyan-500 mb-2">Account Created!</h2>
                <p className="text-slate-400">Please check your email to verify your account.</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Name */}
            <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1">Full Name</label>
                <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    {...register("name")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="John Doe"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="you@example.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
                <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
                <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    {...register("password")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="Min 8 chars, 1 uppercase, 1 number, 1 symbol"
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">Confirm Password</label>
                <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-cyan-500 outline-none"
                    placeholder="••••••••"
                />
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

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
                {isPending ? "Creating Account..." : "Create Account"}
            </button>
        </form>
    );
}
