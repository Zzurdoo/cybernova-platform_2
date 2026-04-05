"use client";

import { useLanguage } from "@/context/LanguageContext";

interface ActivityChartProps {
  streak: number;
  activityData: boolean[]; // Array of 7 booleans representing activity for M, T, W, T, F, S, S
}

export default function ActivityChart({
  streak,
  activityData,
}: ActivityChartProps) {
  const { t } = useLanguage();
  const days = ["M", "T", "W", "T", "F", "S", "S"];

  // Ensure we have exactly 7 days, padding if necessary
  // This logic assumes activityData matches the order of 'days' relative to "This Week"
  // In a real app, you'd map dates to days dynamically.
  const displayData =
    activityData.length >= 7
      ? activityData.slice(0, 7)
      : [...Array(7 - activityData.length).fill(false), ...activityData];

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-slate-500"></span>
          <h2 className="text-sm font-bold text-white uppercase tracking-wide">
            {t.dashboard.activity.thisWeek}
          </h2>
        </div>
        <span className="px-2 py-1 rounded bg-[#06B6D4]/10 text-[#06B6D4] text-xs font-bold border border-[#06B6D4]/20">
          {streak} {t.dashboard.activity.streak}
        </span>
      </div>

      <div className="flex justify-between items-center px-2">
        {days.map((day, index) => (
          <div key={index} className="flex flex-col items-center gap-3 group">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                displayData[index]
                  ? "bg-[#06B6D4] shadow-[0_0_15px_rgba(6,182,212,0.4)] scale-110"
                  : "bg-slate-800 text-slate-600"
              }`}
            >
              {displayData[index] && (
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              )}
            </div>
            <span
              className={`text-[10px] font-medium ${displayData[index] ? "text-white" : "text-slate-600"}`}
            >
              {day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
