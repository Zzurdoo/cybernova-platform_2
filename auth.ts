import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { isAnyAdmin } from "@/lib/rbac";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Google,
    GitHub,
    Credentials({
      credentials: {
        usernameOrEmail: { label: "Username or Email", type: "text" },
        password: { label: "Password", type: "password" },
        loginType: { label: "Login Type", type: "text" },
      },
      authorize: async (credentials) => {
        if (!credentials?.usernameOrEmail || !credentials?.password) {
          return null;
        }

        const loginId = credentials.usernameOrEmail as string;
        const isEmail = loginId.includes("@");

        const user = await prisma.user.findFirst({
          where: isEmail ? { email: loginId } : { username: loginId },
        });

        if (!user || !user.password) {
          return null;
        }

        // RBAC: Admin portal only accepts SUPER_ADMIN or CONTENT_ADMIN
        const loginType = credentials.loginType as string;
        if (loginType === "admin" && !isAnyAdmin(user.role)) {
          throw new Error("Access Denied: Only Admin accounts can login here.");
        }
        // RBAC: Student portal blocks admin accounts — reduce blast radius
        if (loginType === "student" && isAnyAdmin(user.role)) {
          throw new Error("Access Denied: Admin accounts must use the Admin Portal.");
        }

        // Check lockout
        if (user.lockoutUntil && user.lockoutUntil > new Date()) {
          throw new Error(
            "Too many failed attempts. Please try again in 15 minutes.",
          );
        }

        const passwordsMatch = await compare(
          credentials.password as string,
          user.password,
        );

        if (!passwordsMatch) {
          const newFailedAttempts = (user.failedLoginAttempts || 0) + 1;
          let lockoutUntil = null;

          if (newFailedAttempts >= 5) {
            lockoutUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
          }

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: newFailedAttempts,
              lockoutUntil: lockoutUntil,
            },
          });

          return null;
        }

        // Reset on success
        if (user.failedLoginAttempts > 0 || user.lockoutUntil) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: 0,
              lockoutUntil: null,
            },
          });
        }

        return user;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = token.role as string;
        session.user.subscriptionTier = token.subscriptionTier as string;
      }
      return session;
    },
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = (user as any).role; // prisma role
        token.subscriptionTier = (user as any).subscriptionTier;
      }
      return token;
    },
  },
});
