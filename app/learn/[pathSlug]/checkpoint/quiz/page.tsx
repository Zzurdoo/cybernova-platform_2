import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import QuizClient from "@/components/learn/QuizClient";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function CheckpointQuizPage(props: {
  params: Promise<{ pathSlug: string }>;
  searchParams: Promise<{ quizId: string }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { quizId } = searchParams;
  const session = await auth();

  if (!session) {
    redirect(`/login?callbackUrl=/learn/${params.pathSlug}/checkpoint/quiz?quizId=${quizId}`);
  }

  if (!quizId) {
    return (
      <div className="min-h-screen bg-[#0B0F1A] pt-32 text-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">Invalid Assessment</h1>
        <p className="text-slate-400 mb-8">No quiz ID provided for this checkpoint.</p>
        <Link href={`/learn/${params.pathSlug}`}>
          <button className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
            Back to Course
          </button>
        </Link>
      </div>
    );
  }

  console.log(`[QUIZ_DISCOVERY] Loading Checkpoint ID: ${quizId}`);

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        include: {
          answers: true,
        },
      },
    },
  });

  if (!quiz) {
    console.warn(`[QUIZ_DISCOVERY] Checkpoint Not Found: ${quizId}`);
    return (
      <div className="min-h-screen bg-[#0B0F1A] pt-32 text-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">Assessment Not Found</h1>
        <p className="text-slate-400 mb-8">The final checkpoint for this course could not be located.</p>
        <Link href={`/learn/${params.pathSlug}`}>
          <button className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
            Back to Course
          </button>
        </Link>
      </div>
    );
  }

  // Transform questions (Sync with QuizClient format)
  const questions = (quiz.questions || []).map((q) => {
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
      moduleId="checkpoint" // Placeholder for checkpoint context
      title={quiz.title}
    />
  );
}
