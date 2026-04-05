"use client";

import { GraduationCap, Clock, Flame, Trophy } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface StatsCardsProps {
  stats: {
    coursesCompleted: number;
    learningHours: number;
    streak: number;
    achievements: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const { t } = useLanguage();

  const cards = [
    {
      label: t.dashboard.stats.coursesCompleted,
      value: stats.coursesCompleted,
      icon: GraduationCap,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
    },
    {
      label: t.dashboard.stats.learningHours,
      value: stats.learningHours,
      icon: Clock,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "border-blue-400/20",
    },
    {
      label: t.dashboard.stats.streak,
      value: stats.streak,
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      border: "border-orange-500/20",
    },
    {
      label: t.dashboard.stats.achievements,
      value: stats.achievements,
      icon: Trophy,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      border: "border-yellow-400/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-colors group"
        >
          <div
            className={`w-12 h-12 rounded-xl ${card.bg} ${card.border} border flex items-center justify-center group-hover:scale-110 transition-transform`}
          >
            <card.icon className={`w-6 h-6 ${card.color}`} />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{card.value}</div>
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wide">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
