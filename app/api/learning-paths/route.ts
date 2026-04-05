import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// Use force-dynamic so session is always read fresh
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    const userId = session?.user?.id ?? null;

    const paths = await prisma.learningPath.findMany({
      where: { published: true },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              select: { id: true },
            },
          },
        },
      },
    });

    // If user is logged in, fetch their completed lesson IDs in one query
    let completedLessonIds = new Set<string>();
    if (userId) {
      const progress = await prisma.lessonProgress.findMany({
        where: { userId, isCompleted: true },
        select: { lessonId: true },
      });
      completedLessonIds = new Set(progress.map((p) => p.lessonId));
    }

    // Attach progress % to each path
    const pathsWithProgress = paths.map((path) => {
      const allLessonIds = path.modules.flatMap((m) =>
        m.lessons.map((l) => l.id)
      );
      const totalLessons = allLessonIds.length;
      const completedLessons = allLessonIds.filter((id) =>
        completedLessonIds.has(id)
      ).length;
      const progress =
        totalLessons === 0
          ? 0
          : Math.round((completedLessons / totalLessons) * 100);

      return { ...path, progress };
    });

    return NextResponse.json(pathsWithProgress);
  } catch (error) {
    console.error("Error fetching learning paths:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
