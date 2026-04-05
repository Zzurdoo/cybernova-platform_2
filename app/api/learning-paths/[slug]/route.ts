import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const session = await auth();

    const path: any = await prisma.learningPath.findUnique({
      where: { slug: slug },
      include: {
        quizzes: {
          where: { type: "CHECKPOINT" },
          orderBy: { orderIndex: "asc" } as any,
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            quiz: true,
            lessons: {
              orderBy: { order: "asc" },
              include: {
                quiz: {
                  include: {
                    questions: {
                      include: {
                        answers: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!path) {
      return NextResponse.json(
        { error: "Learning path not found" },
        { status: 404 },
      );
    }

    // If user is authenticated, fetch their progress
    if (session?.user?.id) {
      const userProgress = await prisma.lessonProgress.findMany({
        where: {
          userId: session.user.id,
          lesson: {
            module: {
              learningPathId: path.id,
            },
          },
        },
        select: {
          lessonId: true,
          isCompleted: true,
        },
      });

      const completedLessonIds = new Set(
        userProgress.filter((p) => p.isCompleted).map((p) => p.lessonId),
      );

      // Enhance modules with progress data
      const modulesWithProgress = (path.modules as any[]).map((module: any) => {
        const completedCount = (module.lessons as any[]).filter((l: any) =>
          completedLessonIds.has(l.id),
        ).length;
        const totalCount = module.lessons.length;
        const progress =
          totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return {
          ...module,
          type: "MODULE",
          completedLessons: completedCount,
          progress,
        };
      });

      // MERGED CURRICULUM LOGIC (Cisco style)
      const curriculum = [
        ...modulesWithProgress.map((m: any) => ({ ...m, type: "MODULE", sortOrder: m.order })),
        ...(path.quizzes as any[]).map((q: any) => ({ ...q, type: "CHECKPOINT", sortOrder: q.orderIndex }))
      ].sort((a: any, b: any) => a.sortOrder - b.sortOrder);

      // Calculate overall path progress
      const totalLessons = (path.modules as any[]).reduce(
        (sum: number, m: any) => sum + (m.lessons?.length || 0),
        0,
      );
      const completedLessons = completedLessonIds.size;
      const totalProgress =
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0;

      return NextResponse.json({
        ...path,
        curriculum,
        modules: modulesWithProgress,
        totalProgress,
      });
    }

    // Handle Unauthenticated Case
    const baseCurriculum = [
        ...(path.modules as any[]).map((m: any) => ({ ...m, type: "MODULE", sortOrder: Number(m.order) })),
        ...(path.quizzes as any[]).map((q: any) => ({ ...q, type: "CHECKPOINT", sortOrder: Number(q.orderIndex) }))
    ].sort((a: any, b: any) => a.sortOrder - b.sortOrder);

    return NextResponse.json({
        ...path,
        curriculum: baseCurriculum
    });
  } catch (error) {
    console.error("Error fetching learning path:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
