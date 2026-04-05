import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: {
      /** The user's xp */
      xp: number;
      id: string;
      role: string;
      subscriptionTier: string;
    } & DefaultSession["user"];
  }
}
