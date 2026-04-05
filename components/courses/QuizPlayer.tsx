"use client";

/**
 * QuizPlayer.tsx
 * ─────────────────────────────────────────────────────────────────────
 * Interactive Quiz Client Component for NetSec Academy Course Player.
 *
 * ZERO-TRUST: This component intentionally receives ONLY the sanitized,
 * client-safe data contract (question text + answer id/text).
 * The isCorrect and explanation fields are NEVER sent here by the Server.
 * They are returned ONLY after submission from the Server Action.
 */

import { useState, useTransition } from "react";
import { submitLessonQuiz } from "@/actions/quiz";
import { CheckCircle2, XCircle, Trophy, AlertCircle, ChevronRight, RotateCcw } from "lucide-react";

// ─── Strictly-Typed Props (matches Server Component's sanitized fetch) ─────────
export interface QuizAnswer {
    id: string;
    text: string;
}

export interface QuizQuestion {
    id: string;
    text: string;
    points: number;
    answers: QuizAnswer[];
}

// ─── Return shape from submitLessonQuiz Server Action ─────────────────────────
type QuizResultEntry = {
    questionId: string;
    isCorrect: boolean;
    explanation: string | null;
    correctAnswerId: string | null;
};

type QuizResult = {
    success: boolean;
    passed: boolean;
    score: number;
    totalPoints: number;
    percentage: number;
    correctCount: number;
    totalQuestions: number;
    results: QuizResultEntry[];
};

interface QuizPlayerProps {
    lessonId: string;
    courseSlug: string;
    questions: QuizQuestion[];
}

// ─── Answer Option Sub-Component ──────────────────────────────────────────────
function AnswerOption({
    answer,
    isSelected,
    isSubmitted,
    isCorrect,
    isThisTheCorrectOne,
    onSelect,
}: {
    answer: QuizAnswer;
    isSelected: boolean;
    isSubmitted: boolean;
    isCorrect: boolean | null;
    isThisTheCorrectOne: boolean;
    onSelect: (id: string) => void;
}) {
    let stateClasses = "border-gray-200 bg-white hover:border-primary hover:bg-primary/5 cursor-pointer";

    if (isSubmitted) {
        if (isThisTheCorrectOne) {
            stateClasses = "border-emerald-400 bg-emerald-50 cursor-default";
        } else if (isSelected && !isCorrect) {
            stateClasses = "border-red-400 bg-red-50 cursor-default";
        } else {
            stateClasses = "border-gray-200 bg-gray-50 opacity-60 cursor-default";
        }
    } else if (isSelected) {
        stateClasses = "border-primary bg-primary/10 cursor-pointer";
    }

    return (
        <button
            type="button"
            onClick={() => !isSubmitted && onSelect(answer.id)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-left text-sm font-medium transition-all duration-150 ${stateClasses}`}
        >
            {/* Selection Indicator */}
            <div className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSubmitted
                    ? isThisTheCorrectOne
                        ? "border-emerald-500 bg-emerald-500"
                        : isSelected && !isCorrect
                            ? "border-red-500 bg-red-500"
                            : "border-gray-300"
                    : isSelected
                        ? "border-primary bg-primary"
                        : "border-gray-300"
                }`}>
                {isSubmitted && isThisTheCorrectOne && <CheckCircle2 className="w-3 h-3 text-white" />}
                {isSubmitted && isSelected && !isCorrect && !isThisTheCorrectOne && <XCircle className="w-3 h-3 text-white" />}
                {!isSubmitted && isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
            </div>

            <span className={`flex-1 ${isSubmitted && isThisTheCorrectOne
                    ? "text-emerald-700 font-semibold"
                    : isSubmitted && isSelected && !isCorrect
                        ? "text-red-700 font-semibold"
                        : "text-gray-800"
                }`}>
                {answer.text}
            </span>

            {/* Result Icon */}
            {isSubmitted && isThisTheCorrectOne && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
            {isSubmitted && isSelected && !isCorrect && !isThisTheCorrectOne && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
        </button>
    );
}

// ─── Score Banner Sub-Component ───────────────────────────────────────────────
function ScoreBanner({ result }: { result: QuizResult }) {
    const isPassed = result.passed;

    return (
        <div className={`rounded-2xl p-6 text-center border-2 ${isPassed
                ? "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-300"
                : "bg-gradient-to-br from-red-50 to-orange-50 border-red-300"
            }`}>
            {isPassed ? (
                <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            ) : (
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            )}

            <h3 className={`text-2xl font-extrabold mb-1 ${isPassed ? "text-emerald-700" : "text-red-700"}`}>
                {isPassed ? "🎉 Well Done! Quiz Passed!" : "Keep Practicing!"}
            </h3>

            <p className={`text-sm font-medium mb-4 ${isPassed ? "text-emerald-600" : "text-red-600"}`}>
                {isPassed
                    ? `You passed with ${result.percentage}% — lesson marked complete and XP awarded!`
                    : `You scored ${result.percentage}%. You need 80% or higher to pass.`}
            </p>

            <div className="flex items-center justify-center gap-6">
                <div>
                    <p className="text-3xl font-black text-gray-900">{result.correctCount}/{result.totalQuestions}</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Correct</p>
                </div>
                <div className="w-px h-10 bg-gray-300" />
                <div>
                    <p className={`text-3xl font-black ${isPassed ? "text-emerald-600" : "text-red-600"}`}>{result.percentage}%</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Score</p>
                </div>
                <div className="w-px h-10 bg-gray-300" />
                <div>
                    <p className="text-3xl font-black text-gray-900">{result.score}/{result.totalPoints}</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Points</p>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ${isPassed ? "bg-emerald-500" : "bg-red-500"}`}
                    style={{ width: `${result.percentage}%` }}
                />
            </div>
        </div>
    );
}

// ─── Main QuizPlayer Component ────────────────────────────────────────────────
export default function QuizPlayer({ lessonId, courseSlug, questions }: QuizPlayerProps) {
    // selectedAnswers: maps questionId -> answerId
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
    const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const isSubmitted = quizResult !== null;
    const answeredCount = Object.keys(selectedAnswers).length;
    const allAnswered = answeredCount === questions.length;

    const handleSelect = (questionId: string, answerId: string) => {
        if (isSubmitted) return;
        setSelectedAnswers((prev) => ({ ...prev, [questionId]: answerId }));
    };

    const handleSubmit = () => {
        if (!allAnswered || isPending) return;
        setError(null);

        startTransition(async () => {
            const result = await submitLessonQuiz(lessonId, courseSlug, selectedAnswers);

            if ("error" in result) {
                setError(result.error ?? "An unknown error occurred.");
                return;
            }

            setQuizResult(result as QuizResult);
        });
    };

    const handleReset = () => {
        setSelectedAnswers({});
        setQuizResult(null);
        setError(null);
    };

    // Build a fast-lookup map from results
    const resultMap = new Map<string, QuizResultEntry>(
        quizResult?.results.map((r) => [r.questionId, r]) ?? []
    );

    return (
        <div className="space-y-6">
            {/* Score Banner */}
            {isSubmitted && quizResult && <ScoreBanner result={quizResult} />}

            {/* Questions */}
            <div className="space-y-8">
                {questions.map((question, qIndex) => {
                    const resultEntry = resultMap.get(question.id);
                    const selectedAnswer = selectedAnswers[question.id];

                    return (
                        <div
                            key={question.id}
                            className={`bg-white border-2 rounded-2xl p-6 transition-all ${isSubmitted && resultEntry
                                    ? resultEntry.isCorrect
                                        ? "border-emerald-200"
                                        : "border-red-200"
                                    : "border-gray-200"
                                }`}
                        >
                            {/* Question Header */}
                            <div className="flex items-start gap-3 mb-5">
                                <div className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${isSubmitted && resultEntry
                                        ? resultEntry.isCorrect
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-red-100 text-red-700"
                                        : "bg-gray-100 text-gray-600"
                                    }`}>
                                    {qIndex + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="text-gray-900 font-semibold leading-relaxed">{question.text}</p>
                                    <p className="text-xs text-gray-400 mt-1 font-medium">{question.points} point{question.points !== 1 ? "s" : ""}</p>
                                </div>
                                {isSubmitted && resultEntry && (
                                    <div className="shrink-0">
                                        {resultEntry.isCorrect
                                            ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            : <XCircle className="w-5 h-5 text-red-500" />}
                                    </div>
                                )}
                            </div>

                            {/* Answer Options */}
                            <div className="space-y-2.5">
                                {question.answers.map((answer) => (
                                    <AnswerOption
                                        key={answer.id}
                                        answer={answer}
                                        isSelected={selectedAnswer === answer.id}
                                        isSubmitted={isSubmitted}
                                        isCorrect={resultEntry?.isCorrect ?? null}
                                        isThisTheCorrectOne={resultEntry?.correctAnswerId === answer.id}
                                        onSelect={(id) => handleSelect(question.id, id)}
                                    />
                                ))}
                            </div>

                            {/* Explanation (revealed post-submit) */}
                            {isSubmitted && resultEntry?.explanation && (
                                <div className={`mt-4 p-4 rounded-xl flex items-start gap-3 ${resultEntry.isCorrect
                                        ? "bg-emerald-50 border border-emerald-200"
                                        : "bg-amber-50 border border-amber-200"
                                    }`}>
                                    <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${resultEntry.isCorrect ? "text-emerald-600" : "text-amber-600"
                                        }`} />
                                    <p className={`text-sm leading-relaxed ${resultEntry.isCorrect ? "text-emerald-800" : "text-amber-800"
                                        }`}>
                                        <span className="font-bold">Explanation: </span>
                                        {resultEntry.explanation}
                                    </p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Error State */}
            {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                {/* Progress Indicator */}
                <div className="text-sm text-gray-500">
                    {isSubmitted ? (
                        <span className="text-gray-600 font-medium">
                            Results are shown above. Review your answers.
                        </span>
                    ) : (
                        <span>
                            <span className={`font-bold ${allAnswered ? "text-emerald-600" : "text-gray-700"}`}>
                                {answeredCount}
                            </span>
                            <span className="text-gray-400"> / {questions.length} answered</span>
                        </span>
                    )}
                </div>

                {/* Buttons */}
                <div className="flex items-center gap-3">
                    {isSubmitted && (
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Retry
                        </button>
                    )}

                    {!isSubmitted && (
                        <button
                            onClick={handleSubmit}
                            disabled={!allAnswered || isPending}
                            className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                        >
                            {isPending ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    <span>Evaluating...</span>
                                </>
                            ) : (
                                <>
                                    <ChevronRight className="w-4 h-4" />
                                    <span>Submit Quiz</span>
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
