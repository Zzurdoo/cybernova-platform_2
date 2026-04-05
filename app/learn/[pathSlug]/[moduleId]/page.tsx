import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ModuleDetailClient from "@/components/learn/ModuleDetailClient";

export default async function ModuleDetailPage(props: {
  params: Promise<{ pathSlug: string; moduleId: string }>;
}) {
  const params = await props.params;
  const session = await auth();

  if (!session) {
    redirect(`/login?callbackUrl=/learn/${params.pathSlug}/${params.moduleId}`);
  }

  const moduleDataRaw = await prisma.module.findUnique({
    where: { id: params.moduleId },
    include: {
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!moduleDataRaw) {
    return (
      <ModuleDetailClient
        moduleData={null}
        pathSlug={params.pathSlug}
        moduleId={params.moduleId}
      />
    );
  }

  // Fetch user's lesson progress for this module
  const userProgress = await prisma.lessonProgress.findMany({
    where: {
      userId: session.user.id,
      lessonId: {
        in: moduleDataRaw.lessons.map((l) => l.id),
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

  const completedCount = completedLessonIds.size;
  const totalCount = moduleDataRaw.lessons.length;
  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const moduleData = {
    id: moduleDataRaw.id,
    title: moduleDataRaw.title,
    description: moduleDataRaw.description || "",
    progress,
    lessons: moduleDataRaw.lessons.map((l, index) => ({
      id: l.id,
      title: l.title,
      type: l.type || "TEXT",
      order: l.order,
      xp: l.xp,
      completed: completedLessonIds.has(l.id),
      locked:
        index > 0 &&
        !completedLessonIds.has(moduleDataRaw.lessons[index - 1].id), // Lock if previous lesson not completed
    })),
  };

  return (
    <ModuleDetailClient
      moduleData={moduleData}
      pathSlug={params.pathSlug}
      moduleId={params.moduleId}
    />
  );
}
