import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { isAnyAdmin } from "@/lib/rbac";

export async function GET() {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || !isAnyAdmin(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const quizzes = await prisma.quiz.findMany({
    include: {
      lesson: { select: { title: true } },
      module: { select: { title: true, learningPath: { select: { title: true } } } },
      learningPath: { select: { title: true } },
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(quizzes);
}

export async function POST(req: Request) {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || !isAnyAdmin(role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await req.json();
    const { title, description, type, passingScore, orderIndex, lessonId, moduleId, learningPathId, questions, prerequisiteModuleIds } = data;

    // 1. DYNAMIC PAYLOAD CONSTRUCTION (Strictly Partitioned)
    const finalPayload: any = {
      title,
      description: description || null,
      type,
      passingScore: Number(passingScore) || 70,
      orderIndex: Number(orderIndex) || 0,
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
    };

    // 2. CONDITIONAL ID ATTACHMENT (Mutually Exclusive)
    if (type === "LESSON" && lessonId) {
      finalPayload.lessonId = lessonId;
    } else if (type === "MODULE" && moduleId) {
      finalPayload.moduleId = moduleId;
    } else if (type === "CHECKPOINT" && learningPathId) {
      finalPayload.learningPathId = learningPathId;
      if (Array.isArray(prerequisiteModuleIds) && prerequisiteModuleIds.length > 0) {
        finalPayload.prerequisites = {
          create: prerequisiteModuleIds.map((mid: string) => ({
            moduleId: mid,
          })),
        };
      }
    }

    // 3. DEBUG LOGGING (Exacting Inspect)
    console.log("[DYNAMIC_QUIZ_PAYLOAD_DEBUG]");
    console.dir(finalPayload, { depth: null });

    const quiz = await prisma.$transaction(async (tx) => {
      const newQuiz = await tx.quiz.create({
        data: finalPayload,
        include: {
          questions: {
            include: {
              answers: true
            }
          }
        }
      });
      return newQuiz;
    });

    return NextResponse.json(quiz);
  } catch (err: any) {
    console.error("[QUIZ_CREATE_ERROR]", err);
    
    if (err.code === 'P2002') {
      const target = err.meta?.target || 'unknown';
      return NextResponse.json({ 
        error: "Conflict", 
        message: `Unique constraint violation: ${target}. Selection may already have a quiz.`,
        code: err.code
      }, { status: 409 });
    }

    return NextResponse.json({ 
        error: "Internal Server Error", 
        message: err.message,
        code: err.code,
        meta: err.meta
    }, { status: 500 });
  }
}
