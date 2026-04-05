"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { awardXp } from "@/lib/gamification";

export async function markLessonComplete(lessonId: string, courseSlug: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized: Please log in to save your progress.");
  }

  try {
    const userId = session.user.id;

    // Fetch lesson to get its XP value & check if already completed
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { xp: true },
    });

    // Check if this lesson was already completed (idempotency guard on XP award)
    const existing = await prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
      select: { isCompleted: true },
    });

    const alreadyCompleted = existing?.isCompleted === true;

    // Use Prisma's robust upsert to safely execute the idempotency requirement
    await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        isCompleted: true,
      },
      create: {
        userId,
        lessonId,
        isCompleted: true,
      },
    });

    // Only award XP on the FIRST completion, not on repeated clicks
    if (!alreadyCompleted && lesson && lesson.xp > 0) {
      await awardXp(userId, lesson.xp);
    }

    revalidatePath(`/courses/${courseSlug}`);
    revalidatePath(`/courses/${courseSlug}/lesson/${lessonId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/leaderboard");
    revalidatePath("/core-panel/analytics");
    revalidatePath("/core-panel/users");

    return { success: true };
  } catch (error) {
    console.error("[markLessonComplete]", error);
    throw new Error("Failed to mark lesson as complete. Please try again.");
  }
}
