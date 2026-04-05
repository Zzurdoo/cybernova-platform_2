"use client";

import { signIn } from "next-auth/react";
import { useState, Suspense, useTransition } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginSchemaType } from "@/lib/validations/auth";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/core-panel";

  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (data: LoginSchemaType) => {
    setServerError(null);
    startTransition(async () => {
      const result = await signIn("credentials", {
        usernameOrEmail: data.email,
        password: data.password,
        loginType: "admin",
        redirect: false,
      });

      if (result?.error) {
        setServerError("Invalid admin credentials.");
        return;
      }

      router.push(callbackUrl);
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0F1A] p-4 text-white font-sans">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-[#161E2E] rounded-2xl shadow-[0_0_40px_rgba(6,182,212,0.1)] border border-slate-800"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 mb-4 border border-slate-700">
            <i className="fas fa-lock text-2xl text-cyan-400"></i>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Admin Portal</h1>
          <p className="text-slate-400 text-sm">Sign in to access the control panel</p>
        </div>

        {serverError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
              Admin Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <i className="fas fa-user text-sm"></i>
              </span>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                disabled={isPending}
                className="w-full pl-10 pr-4 py-3 bg-[#0B0F1A] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-white placeholder-slate-600 disabled:opacity-60"
                placeholder="admin@nextgen.academy"
              />
            </div>
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <i className="fas fa-key text-sm"></i>
              </span>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
                disabled={isPending}
                className="w-full pl-10 pr-4 py-3 bg-[#0B0F1A] border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-white placeholder-slate-600 disabled:opacity-60"
                placeholder="••••••••"
              />
            </div>
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full mt-2 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i>
                Authenticating...
              </>
            ) : (
              <>
                Login to Control Panel
                <i className="fas fa-arrow-right"></i>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Return to Public Site
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center text-white">
          Loading Admin Portal...
        </div>
      }
    >
      <link
        href="/admin-assets/vendor/fontawesome-free/css/all.min.css"
        rel="stylesheet"
        type="text/css"
        // @ts-ignore
        precedence="default"
      />
      <AdminLoginForm />
    </Suspense>
  );
}
