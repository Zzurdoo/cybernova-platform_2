import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import LessonDetailClient from "@/components/learn/LessonDetailClient";

export default async function LessonDetailPage(props: {
  params: Promise<{ pathSlug: string; moduleId: string; lessonId: string }>;
}) {
  const params = await props.params;
  const session = await auth();

  if (!session) {
    redirect(
      `/login?callbackUrl=/learn/${params.pathSlug}/${params.moduleId}/${params.lessonId}`,
    );
  }

  // Fetch the full Learning Path data to populate the Course Player sidebar
  const fullPathData: any = await prisma.learningPath.findUnique({
    where: { slug: params.pathSlug },
    include: {
      quizzes: {
        orderBy: { orderIndex: "asc" } as any,
      },
      modules: {
        orderBy: { order: "asc" },
        include: {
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
  });

  if (!fullPathData) {
    return <div className="text-white text-center pt-32">Learning path not found</div>;
  }

  // Find the specific module and lesson within the full data
  const currentModule = (fullPathData.modules as any[]).find((m: any) => m.id === params.moduleId);
  const currentLesson = (currentModule?.lessons as any[])?.find((l: any) => l.id === params.lessonId);

  if (!currentModule || !currentLesson) {
    return <div className="text-white text-center pt-32">Lesson not found</div>;
  }

  // Calculate curriculum for the sidebar (Sync with API)
  const curriculum = [
    ...(fullPathData.modules as any[]).map((m: any) => ({ ...m, type: "MODULE", sortOrder: Number(m.order) })),
    ...(fullPathData.quizzes as any[]).map((q: any) => ({ ...q, type: "CHECKPOINT", sortOrder: Number(q.orderIndex) }))
  ].sort((a: any, b: any) => a.sortOrder - b.sortOrder);

  // Check completion status
  const isCompleted = await prisma.lessonProgress.findUnique({
    where: {
      userId_lessonId: {
        userId: session.user.id,
        lessonId: params.lessonId,
      },
    },
  });

  return (
    <LessonDetailClient
      fullPathData={JSON.parse(JSON.stringify(fullPathData))}
      curriculum={JSON.parse(JSON.stringify(curriculum))}
      currentLesson={JSON.parse(JSON.stringify(currentLesson))}
      currentModule={JSON.parse(JSON.stringify(currentModule))}
      pathSlug={params.pathSlug}
      moduleId={params.moduleId}
      lessonId={params.lessonId}
      isCompleted={!!isCompleted?.isCompleted}
    />
  );
}
