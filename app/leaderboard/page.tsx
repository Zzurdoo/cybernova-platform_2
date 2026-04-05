import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import LeaderboardClient from "@/components/leaderboard/LeaderboardClient";
import { redirect } from "next/navigation";

// Revalidate every hour
export const revalidate = 3600;

export default async function LeaderboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    orderBy: {
      xp: "desc",
    },
    select: {
      id: true,
      name: true,
      image: true,
      xp: true,
      streak: true,
      badges: true,
      // Exclude email, password, etc.
    },
  });

  return <LeaderboardClient users={users} currentUserId={session?.user?.id} />;
}
