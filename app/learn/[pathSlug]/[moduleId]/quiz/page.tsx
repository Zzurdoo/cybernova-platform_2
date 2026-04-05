import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import QuizClient from "@/components/learn/QuizClient";

export default async function QuizPage(props: {
  params: Promise<{ pathSlug: string; moduleId: string }>;
}) {
  const params = await props.params;
  const session = await auth();

  if (!session) {
    redirect(
      `/login?callbackUrl=/learn/${params.pathSlug}/${params.moduleId}/quiz`,
    );
  }

  console.log(`[QUIZ_FETCH_STUDENT] Params:`, params);

  const quiz = await prisma.quiz.findUnique({
    where: { moduleId: params.moduleId },
    include: {
      questions: {
        include: {
          answers: true,
        },
      },
    },
  });

  if (!quiz) {
    console.warn(`[QUIZ_FETCH_STUDENT] Quiz not found for moduleId: ${params.moduleId}`);
    return (
      <div className="min-h-screen bg-[#0B0F1A] pt-32 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Quiz Not Found</h1>
        <p className="text-slate-400">
          There is no quiz available for this module yet.
        </p>
      </div>
    );
  }

  console.log(`[QUIZ_FETCH_STUDENT] Successfully found quiz: ${quiz.title} with ${quiz.questions.length} questions`);

  // Transform questions to simpler objects with support for the new relational model
  const questions = (quiz.questions || []).map((q) => {
    // If q.options is empty, use the new Answer relationship
    const hasAnswers = q.answers && q.answers.length > 0;
    const optionsArray = hasAnswers 
      ? q.answers.map((a) => a.text)
      : (q.options ? JSON.parse(q.options) : []);
    
    const correctAnswer = hasAnswers
      ? (q.answers.find((a) => a.isCorrect)?.text || "")
      : (q.correctAnswer || "");

    return {
      id: q.id,
      text: q.text,
      options: JSON.stringify(optionsArray),
      correctAnswer: correctAnswer,
      points: q.points,
    };
  });

  return (
    <QuizClient
      quizId={quiz.id}
      questions={questions}
      pathSlug={params.pathSlug}
      moduleId={params.moduleId}
      title={quiz.title}
    />
  );
}
