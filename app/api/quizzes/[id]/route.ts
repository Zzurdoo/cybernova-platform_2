import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    console.log(`[QUIZ_FETCH] Attempting to fetch quiz ID: ${id}`);
    
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            answers: true,
          },
        },
      },
    });

    if (!quiz) {
      console.warn(`[QUIZ_FETCH] Quiz not found: ${id}`);
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    console.log(`[QUIZ_FETCH] Successfully fetched quiz: ${quiz.title} with ${quiz.questions.length} questions`);

    // Transform questions to include 'options' (JSON) and 'correctAnswer' from answers relation
    const formattedQuiz = {
      ...quiz,
      questions: quiz.questions.map((q) => {
        const optionsArray = q.answers.map((a) => a.text);
        const correctAnswer = q.answers.find((a) => a.isCorrect)?.text || "";

        return {
          ...q,
          options: JSON.stringify(optionsArray),
          correctAnswer,
        };
      }),
    };

    return NextResponse.json(formattedQuiz);
  } catch (error: any) {
    console.error(`[QUIZ_FETCH_ERROR] Error fetching quiz ${id}:`, error);
    return NextResponse.json(
      { error: "Internal Server Error", message: error.message },
      { status: 500 }
    );
  }
}
