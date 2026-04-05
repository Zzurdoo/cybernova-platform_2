import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { isAnyAdmin } from "@/lib/rbac";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || !isAnyAdmin(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          answers: true,
        },
      },
      prerequisites: true,
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }

  return NextResponse.json(quiz);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || !isAnyAdmin(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.quiz.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[QUIZ_DELETE_ERROR]", err);
    return NextResponse.json({ 
      error: "Internal Server Error", 
      message: err.message 
    }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || !isAnyAdmin(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const data = await req.json();
    console.log("[QUIZ_UPDATE_RAW_PAYLOAD] ID:", id);
    console.dir(data, { depth: null });

    const { title, description, type, passingScore, orderIndex, lessonId, moduleId, learningPathId, questions, prerequisiteModuleIds } = data;

    const quiz = await prisma.$transaction(async (tx) => {
      await tx.question.deleteMany({
        where: { quizId: id },
      });

      await tx.checkpointPrerequisite.deleteMany({
        where: { quizId: id },
      });

      // BUILD CLEAN UPDATE PAYLOAD (Solves relation conflicts during type changes)
      const updatePayload: any = {
        title,
        description: description || null,
        type,
        passingScore: Number(passingScore) || 70,
        orderIndex: Number(orderIndex) || 0,
        // Explicitly nullify other relations to prevent multiple foreign keys error
        lessonId: (type === "LESSON" && lessonId && typeof lessonId === "string") ? lessonId : null,
        moduleId: (type === "MODULE" && moduleId && typeof moduleId === "string") ? moduleId : null,
        learningPathId: (type === "CHECKPOINT" && learningPathId && typeof learningPathId === "string") ? learningPathId : null,
        questions: {
          create: (questions || [])
            .filter((q: any) => q.text && q.text.trim() !== "")
            .map((q: any) => ({
              text: q.text,
              explanation: q.explanation || null,
              points: Number(q.points) || 10,
              answers: {
                create: (q.answers || []).map((a: any) => ({
                  text: a.text,
                  isCorrect: Boolean(a.isCorrect),
                })),
              },
            })),
        },
        prerequisites: type === "CHECKPOINT" && prerequisiteModuleIds?.length > 0 
          ? {
              create: prerequisiteModuleIds.map((mid: string) => ({
                moduleId: mid,
              })),
            }
          : undefined,
      };

      return tx.quiz.update({
        where: { id },
        data: updatePayload,
        include: {
          questions: {
            include: {
              answers: true
            }
          }
        }
      });
    });

    console.log("[QUIZ_UPDATED_RESULT]", JSON.stringify(quiz, null, 2));

    return NextResponse.json({ success: true, quiz });
  } catch (err) {
    console.error("[QUIZ_UPDATE_ERROR]", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
