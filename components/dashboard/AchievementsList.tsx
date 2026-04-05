"use client";

import { Trophy, Star, Zap, Award } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface Achievement {
  id: string;
  name: string;
  description: string;
  earnedAt: Date;
  rarity: "COMMON" | "RARE" | "EPIC" | "LEGENDARY";
}

interface AchievementsListProps {
  achievements: Achievement[];
  total: number;
}

export default function AchievementsList({
  achievements,
  total,
}: AchievementsListProps) {
  const { t } = useLanguage();

  const rarityStyles = {
    COMMON: {
      border: "border-slate-700",
      bg: "bg-slate-800/50",
      iconColor: "text-slate-400",
      shadow: "",
    },
    RARE: {
      border: "border-blue-500/50",
      bg: "bg-blue-500/10",
      iconColor: "text-blue-400",
      shadow: "shadow-[0_0_15px_rgba(59,130,246,0.15)]",
    },
    EPIC: {
      border: "border-purple-500/50",
      bg: "bg-purple-500/10",
      iconColor: "text-purple-400",
      shadow: "shadow-[0_0_15px_rgba(168,85,247,0.15)]",
    },
    LEGENDARY: {
      border: "border-yellow-500/50",
      bg: "bg-yellow-500/10",
      iconColor: "text-yellow-400",
      shadow: "shadow-[0_0_15px_rgba(234,179,8,0.15)]",
    },
  };

  const getIcon = (rarity: string) => {
    switch (rarity) {
      case "LEGENDARY":
        return Trophy;
      case "EPIC":
        return Zap;
      case "RARE":
        return Star;
      default:
        return Award;
    }
  };

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">
          {t.dashboard.latestAchievements}
        </h2>
        <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] text-slate-400 font-bold border border-white/5">
          {total} Total
        </span>
      </div>

      {achievements.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-slate-800 rounded-xl">
          <Trophy className="w-8 h-8 text-slate-700 mb-2" />
          <p className="text-sm text-slate-500">
            No achievements yet. Keep learning!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {achievements.map((achievement) => {
            const style =
              rarityStyles[achievement.rarity as keyof typeof rarityStyles] ||
              rarityStyles.COMMON;
            const Icon = getIcon(achievement.rarity);

            return (
              <div
                key={achievement.id}
                className={`flex items-center gap-4 p-3 rounded-xl border ${style.border} ${style.bg} ${style.shadow} transition-transform hover:scale-[1.02]`}
              >
                <div
                  className={`w-10 h-10 rounded-lg bg-[#0B0F1A] flex items-center justify-center shrink-0 border border-white/5`}
                >
                  <Icon className={`w-5 h-5 ${style.iconColor}`} />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="text-sm font-bold text-white truncate">
                      {achievement.name}
                    </h4>
                    <span
                      className={`text-[9px] font-bold uppercase ${style.iconColor} px-1.5 py-0.5 rounded bg-black/30`}
                    >
                      {achievement.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">
                    {achievement.description}
                  </p>
                  <p className="text-[10px] text-slate-600 mt-1">
                    Earned {new Date(achievement.earnedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
