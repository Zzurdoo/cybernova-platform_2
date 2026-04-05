"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, ClipboardCheck, AlertCircle } from "lucide-react";

interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  explanation?: string;
  answers: Answer[];
}

interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

interface InlineQuizProps {
  quiz: Quiz;
}

export default function InlineQuiz({ quiz }: InlineQuizProps) {
  const [selections, setSelections] = useState<Record<string, string>>({}); // questionId -> answerId
  const [isChecked, setIsChecked] = useState(false);

  const toggleSelection = (questionId: string, answerId: string) => {
    if (isChecked) return; // Lock selections after check
    setSelections((prev) => ({ ...prev, [questionId]: answerId }));
  };

  const handleCheck = () => {
    setIsChecked(true);
  };

  const isAnswerCorrect = (question: Question) => {
    const selectedId = selections[question.id];
    const correctAnswer = question.answers.find((a) => a.isCorrect);
    return selectedId === correctAnswer?.id;
  };

  return (
    <div className="mt-16 py-12 border-t border-slate-800/50">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6 text-blue-400" />
        </div>
        <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Check Your Understanding</h2>
            <p className="text-slate-400 text-sm font-medium">Verify your mastery of this topic before moving on.</p>
        </div>
      </div>

      <div className="space-y-12">
        {quiz.questions.map((question, qIdx) => {
          const selectedAnswerId = selections[question.id];
          const correct = isChecked ? isAnswerCorrect(question) : null;

          return (
            <motion.div
              key={question.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: qIdx * 0.1 }}
              className="relative"
            >
              <div className="flex gap-4 mb-6">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-slate-400 italic">
                    {qIdx + 1}
                </span>
                <h3 className="text-xl font-bold text-white leading-snug pt-1">
                  {question.text}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 ml-12">
                {question.answers.map((answer) => {
                  const isSelected = selectedAnswerId === answer.id;
                  let cardClass = "bg-slate-900/30 border-slate-800 hover:border-slate-700 text-slate-300";
                  
                  if (isSelected) {
                    cardClass = "bg-blue-600/10 border-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.1)]";
                  }

                  if (isChecked) {
                    if (answer.isCorrect) {
                      cardClass = "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]";
                    } else if (isSelected && !answer.isCorrect) {
                      cardClass = "bg-red-500/10 border-red-500/50 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.1)]";
                    } else {
                      cardClass = "bg-slate-900/10 border-slate-800 opacity-50 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={answer.id}
                      onClick={() => toggleSelection(question.id, answer.id)}
                      disabled={isChecked}
                      className={`group relative flex items-center justify-between p-5 rounded-2xl border-2 transition-all text-left outline-none ${cardClass}`}
                    >
                      <span className="text-base font-medium pr-8">{answer.text}</span>
                      
                      {isChecked && answer.isCorrect && (
                        <Check className="w-5 h-5 text-emerald-400 absolute right-5" />
                      )}
                      {isChecked && isSelected && !answer.isCorrect && (
                        <X className="w-5 h-5 text-red-400 absolute right-5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Feedback Explanation */}
              <AnimatePresence>
                {isChecked && question.explanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 ml-12 pl-4 border-l-2 border-slate-800"
                  >
                    <div className="flex gap-2 text-slate-400 text-sm italic leading-relaxed">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-slate-500" />
                        <p>{question.explanation}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-12 flex justify-center">
        {!isChecked ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCheck}
            disabled={Object.keys(selections).length < quiz.questions.length}
            className={`
              px-12 py-4 rounded-2xl font-black text-lg shadow-xl transition-all
              ${Object.keys(selections).length < quiz.questions.length
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20"
              }
            `}
          >
            Check Answers
          </motion.button>
        ) : (
          <div className="flex flex-col items-center gap-4">
             <div className="flex items-center gap-2 text-emerald-400 font-bold bg-emerald-500/10 px-6 py-2 rounded-full border border-emerald-500/20">
                <CheckCircle2 className="w-4 h-4" />
                <span>Knowledge Check Completed</span>
             </div>
             <p className="text-slate-500 text-sm font-medium">Continue to the next lesson below.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Missing Lucide-Icons
function CheckCircle2({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
    )
}
