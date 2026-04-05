"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { awardXp } from "@/lib/gamification";

export async function submitQuiz(
  quizId: string,
  answers: Record<string, string>,
) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  const userId = session.user.id;

  try {
    // Fetch quiz with questions
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });

    if (!quiz) {
      return { error: "Quiz not found" };
    }

    let score = 0;
    let totalPoints = 0;
    let correctCount = 0;

    // Calculate score
    quiz.questions.forEach((q) => {
      totalPoints += q.points;
      if (answers[q.id] === q.correctAnswer) {
        score += q.points;
        correctCount++;
      }
    });

    const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
    const passed = percentage >= 80;
    const xpAwarded = passed ? 50 : 0;

    // If passed, award XP (only if not already awarded for this quiz module?)
    // For now, we'll just award it. In a real app, we should check if they already got XP for this quiz.
    // Since we don't have a distinct "QuizProgress" model, we might want to use ActivityLog or check user badges.
    // For simplicity as requested: "Give the user +50 XP via Server Action".

    if (passed) {
      // Use the centralized XP engine so MonthlyLeaderboard is updated atomically
      await awardXp(userId, xpAwarded);

      // Log outside transaction — fire-and-forget
      void writeAuditLog({
        actorId: userId,
        actorRole: "STUDENT",
        action: "LESSON_COMPLETED",
        outcome: "SUCCESS",
        targetModel: "Quiz",
        targetId: quizId,
        newValue: { quizTitle: quiz.title, score, percentage, xpAwarded },
      });

      revalidatePath("/dashboard");
    }

    return {
      success: true,
      passed,
      score,
      totalPoints,
      percentage: Math.round(percentage),
      xpAwarded,
      correctCount,
      totalQuestions: quiz.questions.length,
    };
  } catch (error) {
    console.error("Failed to submit quiz:", error);
    return { error: "Failed to submit quiz" };
  }
}

import { markLessonComplete } from "./progress";

export async function submitLessonQuiz(
  lessonId: string,
  courseSlug: string,
  selectedAnswers: Record<string, string>,
) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        questions: {
          include: { answers: true },
        },
      },
    });

    if (!lesson || lesson.type !== "QUIZ") {
      return { error: "Quiz not found or invalid" };
    }

    let score = 0;
    let totalPoints = 0;
    let correctCount = 0;

    // The exact results payload mapped for the client UI
    const results: Array<{
      questionId: string;
      isCorrect: boolean;
      explanation: string | null;
      correctAnswerId: string | null;
    }> = [];

    lesson.questions.forEach((q) => {
      totalPoints += q.points;

      const submittedAnswerId = selectedAnswers[q.id];
      const correctAnswer = q.answers.find((a) => a.isCorrect);

      const isCorrect = submittedAnswerId === correctAnswer?.id;

      if (isCorrect) {
        score += q.points;
        correctCount++;
      }

      results.push({
        questionId: q.id,
        isCorrect,
        explanation: q.explanation,
        correctAnswerId: correctAnswer?.id || null,
      });
    });

    const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;
    const passed = percentage >= 80;

    // Securely trigger lesson completion via the existing progress action
    if (passed) {
      await markLessonComplete(lessonId, courseSlug);
    }

    return {
      success: true,
      passed,
      score,
      totalPoints,
      percentage: Math.round(percentage),
      correctCount,
      totalQuestions: lesson.questions.length,
      results,
    };
  } catch (error) {
    console.error("[submitLessonQuiz]", error);
    return { error: "Failed to evaluate the quiz." };
  }
}
