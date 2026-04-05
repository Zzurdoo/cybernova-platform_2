"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Award,
  Trophy,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { submitQuiz } from "@/actions/quiz";
import { useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import { toast } from "sonner";

interface Question {
  id: string;
  text: string;
  options: string; // JSON string
  correctAnswer: string;
  points: number;
}

interface QuizClientProps {
  quizId: string;
  questions: Question[];
  pathSlug: string;
  moduleId: string;
  title: string;
}

export default function QuizClient({
  quizId,
  questions,
  pathSlug,
  moduleId,
  title,
}: QuizClientProps) {
  const { t } = useLanguage();
  const router = useRouter();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const currentQuestion = questions && questions.length > 0 ? questions[currentQuestionIndex] : null;

  // Safe parsing for options
  let options: string[] = [];
  if (currentQuestion) {
    try {
      options = typeof currentQuestion.options === 'string' 
        ? JSON.parse(currentQuestion.options) 
        : (Array.isArray(currentQuestion.options) ? currentQuestion.options : []);
    } catch (e) {
      console.error("Failed to parse quiz options", e);
      options = [];
    }
  }

  const handleOptionSelect = (option: string) => {
    if (isChecked || !currentQuestion) return;
    setSelectedOption(option);
  };

  const handleCheck = () => {
    if (!selectedOption || !currentQuestion) return;

    setIsChecked(true);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: selectedOption,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsChecked(false);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const resultData = await submitQuiz(quizId, answers);
      setResult(resultData);
      setIsCompleted(true);

      if (resultData.passed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (error) {
      console.error("Quiz submission failed", error);
      toast.error("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCompleted && result) {
    return (
      <div className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-[#161E2E] border border-slate-700/50 rounded-2xl p-8 text-center"
        >
          <div className="flex justify-center mb-6">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center ${result.passed ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"}`}
            >
              {result.passed ? (
                <Trophy className="w-12 h-12" />
              ) : (
                <RotateCcw className="w-12 h-12" />
              )}
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-2">
            {result.passed ? t.quiz.congratulations : t.quiz.score}
          </h2>

          <p className="text-slate-400 mb-8">
            {result.passed
              ? "You've successfully completed this module's quiz!"
              : "Don't worry, you can try again to improve your score."}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="text-sm text-slate-400 mb-1">{t.quiz.score}</div>
              <div
                className={`text-2xl font-bold ${result.passed ? "text-green-400" : "text-orange-400"}`}
              >
                {result.percentage}%
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/50">
              <div className="text-sm text-slate-400 mb-1">XP Gained</div>
              <div className="text-2xl font-bold text-primary">
                +{result.xpAwarded} XP
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl border border-slate-700 text-white font-medium hover:bg-slate-800 transition-colors"
            >
              {t.quiz.tryAgain}
            </button>
            <Link href={`/learn/${pathSlug}/${moduleId}`}>
              <button className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
                Back to Module
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-[#0B0F1A] pt-32 text-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">No Questions Available</h1>
        <p className="text-slate-400 mb-8">This quiz doesn't have any questions yet.</p>
        <Link href={`/learn/${pathSlug}/${moduleId}`}>
          <button className="px-6 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
            Back to Module
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/learn/${pathSlug}/${moduleId}`}
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            <span>Back</span>
          </Link>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            <div className="text-slate-400 font-medium">
              {currentQuestionIndex + 1} / {questions.length}
            </div>
          </div>
          {/* Progress Bar */}
          <div className="h-2 bg-slate-800 rounded-full mt-4 overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{
                width: `${(currentQuestionIndex / questions.length) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-[#161E2E] border border-slate-700/50 rounded-2xl p-6 md:p-8"
        >
          <div className="mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-bold mb-4">
              {t.quiz.question} {currentQuestionIndex + 1}
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-white">
              {currentQuestion.text}
            </h2>
          </div>

          <div className="space-y-3">
            {options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQuestion.correctAnswer;

              let optionStyle =
                "border-slate-700 bg-slate-800/30 text-slate-300 hover:border-slate-600";

              if (isChecked) {
                if (isCorrect) {
                  optionStyle =
                    "border-green-500/50 bg-green-500/10 text-green-400";
                } else if (isSelected && !isCorrect) {
                  optionStyle = "border-red-500/50 bg-red-500/10 text-red-400";
                } else {
                  optionStyle = "border-slate-700 opacity-50";
                }
              } else if (isSelected) {
                optionStyle = "border-primary bg-primary/10 text-primary";
              }

              return (
                <motion.button
                  key={idx}
                  whileTap={!isChecked ? { scale: 0.99 } : {}}
                  onClick={() => handleOptionSelect(option)}
                  disabled={isChecked}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${optionStyle}`}
                >
                  <span className="font-medium">{option}</span>
                  {isChecked && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  )}
                  {isChecked && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-8 pt-6 border-t border-slate-700/50 flex justify-end">
            {!isChecked ? (
              <button
                onClick={handleCheck}
                disabled={!selectedOption}
                className={`px-8 py-3 rounded-xl font-bold text-white transition-all ${
                  selectedOption
                    ? "bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
                    : "bg-slate-700 text-slate-400 cursor-not-allowed"
                }`}
              >
                Check Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-8 py-3 rounded-xl font-bold bg-white text-slate-900 hover:bg-slate-100 shadow-lg flex items-center gap-2 transition-all"
              >
                {currentQuestionIndex < questions.length - 1
                  ? t.quiz.next
                  : t.quiz.seeResult}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
