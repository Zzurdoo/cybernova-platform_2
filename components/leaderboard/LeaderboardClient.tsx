"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { Trophy, Medal, Crown, Flame, Award } from "lucide-react";
import Image from "next/image";

interface LeaderboardUser {
  id: string;
  name: string | null;
  image: string | null;
  xp: number;
  streak: number;
  badges: number;
}

interface LeaderboardClientProps {
  users: LeaderboardUser[];
  currentUserId?: string;
}

export default function LeaderboardClient({
  users,
  currentUserId,
}: LeaderboardClientProps) {
  const { t } = useLanguage();

  const topThree = users.slice(0, 3);
  const restUsers = users.slice(3);

  const getRankTitle = (xp: number) => {
    if (xp >= 2000)
      return { title: t.leaderboard.ranks.elite, color: "text-purple-400" };
    if (xp >= 501)
      return { title: t.leaderboard.ranks.specialist, color: "text-blue-400" };
    if (xp >= 101)
      return { title: t.leaderboard.ranks.apprentice, color: "text-green-400" };
    return { title: t.leaderboard.ranks.novice, color: "text-slate-400" };
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A] pt-24 md:pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center p-3 mb-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-purple-600/20 border border-amber-500/20 backdrop-blur-xl"
          >
            <Trophy className="w-8 h-8 text-amber-500 mr-3" />
            <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
              {t.leaderboard.title}
            </h1>
            <Trophy className="w-8 h-8 text-amber-500 ml-3" />
          </motion.div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            {t.leaderboard.subtitle}
          </p>
        </div>

        {/* Empty State */}
        {users.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 rounded-2xl bg-[#161E2E]/50 border border-slate-700/50 backdrop-blur-sm"
          >
            <div className="inline-flex items-center justify-center p-6 rounded-full bg-slate-800/50 mb-6">
              <Trophy className="w-12 h-12 text-slate-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Competition starts soon!
            </h2>
            <p className="text-slate-400">
              Be the first to join the leaderboard by completing a lesson.
            </p>
          </motion.div>
        ) : (
          <>
            {/* Podium */}
            {topThree.length > 0 && (
              <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-8 mb-20 px-4">
                {/* ... Podium Logic ... */}
                {/* 2nd Place */}
                {topThree[1] && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="order-2 md:order-1 relative w-full md:w-1/3 max-w-[280px]"
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                      <Medal className="w-12 h-12 text-slate-300 drop-shadow-[0_0_15px_rgba(203,213,225,0.5)]" />
                    </div>
                    <div className="bg-[#161E2E]/80 backdrop-blur-md border-2 border-slate-400/50 rounded-t-3xl p-6 text-center h-[280px] flex flex-col items-center justify-end relative shadow-[0_0_30px_-5px_rgba(148,163,184,0.3)]">
                      <div className="w-20 h-20 rounded-full border-4 border-slate-400 overflow-hidden mb-4 relative">
                        {topThree[1].image ? (
                          <Image
                            src={topThree[1].image}
                            alt={topThree[1].name || "User"}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-700 flex items-center justify-center text-2xl font-bold text-white">
                            {topThree[1].name?.[0] || "U"}
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1 line-clamp-1">
                        {topThree[1].name}
                      </h3>
                      <div
                        className={`text-sm font-medium mb-3 ${getRankTitle(topThree[1].xp).color}`}
                      >
                        {getRankTitle(topThree[1].xp).title}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-900/50 px-4 py-2 rounded-full">
                        <div className="flex items-center gap-1">
                          <span className="text-amber-400 font-bold text-lg">
                            {topThree[1].xp}
                          </span>{" "}
                          XP
                        </div>
                        <div className="w-px h-4 bg-slate-700" />
                        <div className="flex items-center gap-1">
                          <Award className="w-3 h-3 text-purple-400" />
                          <span>{topThree[1].badges}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 right-4 text-5xl font-black text-slate-800/50 select-none">
                        2
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 1st Place */}
                {topThree[0] && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="order-1 md:order-2 relative w-full md:w-1/3 max-w-[320px] z-10"
                  >
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 animate-bounce">
                      <Crown className="w-14 h-14 text-amber-400 drop-shadow-[0_0_20px_rgba(251,191,36,0.6)]" />
                    </div>
                    <div className="bg-[#161E2E] backdrop-blur-md border-2 border-amber-400 rounded-t-3xl p-8 text-center h-[340px] flex flex-col items-center justify-end relative shadow-[0_0_50px_0px_rgba(251,191,36,0.3)]">
                      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 to-transparent rounded-t-3xl" />
                      <div className="w-28 h-28 rounded-full border-4 border-amber-400 overflow-hidden mb-6 relative shadow-xl">
                        {topThree[0].image ? (
                          <Image
                            src={topThree[0].image}
                            alt={topThree[0].name || "User"}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-700 flex items-center justify-center text-4xl font-bold text-white">
                            {topThree[0].name?.[0] || "U"}
                          </div>
                        )}
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-1 line-clamp-1">
                        {topThree[0].name}
                      </h3>
                      <div
                        className={`text-base font-medium mb-4 ${getRankTitle(topThree[0].xp).color}`}
                      >
                        {getRankTitle(topThree[0].xp).title}
                      </div>
                      <div className="flex items-center gap-5 text-sm text-slate-400 bg-amber-500/10 border border-amber-500/20 px-6 py-2.5 rounded-full z-10">
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-400 font-bold text-xl">
                            {topThree[0].xp}
                          </span>{" "}
                          XP
                        </div>
                        <div className="w-px h-5 bg-amber-500/30" />
                        <div className="flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-purple-400" />
                          <span>{topThree[0].badges}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 right-4 text-6xl font-black text-amber-500/10 select-none">
                        1
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3rd Place */}
                {topThree[2] && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="order-3 relative w-full md:w-1/3 max-w-[280px]"
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                      <Medal className="w-12 h-12 text-amber-700 drop-shadow-[0_0_15px_rgba(180,83,9,0.5)]" />
                    </div>
                    <div className="bg-[#161E2E]/80 backdrop-blur-md border-2 border-amber-700/50 rounded-t-3xl p-6 text-center h-[250px] flex flex-col items-center justify-end relative shadow-[0_0_30px_-5px_rgba(180,83,9,0.3)]">
                      <div className="w-20 h-20 rounded-full border-4 border-amber-700 overflow-hidden mb-4 relative">
                        {topThree[2].image ? (
                          <Image
                            src={topThree[2].image}
                            alt={topThree[2].name || "User"}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-700 flex items-center justify-center text-2xl font-bold text-white">
                            {topThree[2].name?.[0] || "U"}
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1 line-clamp-1">
                        {topThree[2].name}
                      </h3>
                      <div
                        className={`text-sm font-medium mb-3 ${getRankTitle(topThree[2].xp).color}`}
                      >
                        {getRankTitle(topThree[2].xp).title}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-900/50 px-4 py-2 rounded-full">
                        <div className="flex items-center gap-1">
                          <span className="text-amber-400 font-bold text-lg">
                            {topThree[2].xp}
                          </span>{" "}
                          XP
                        </div>
                        <div className="w-px h-4 bg-slate-700" />
                        <div className="flex items-center gap-1">
                          <Award className="w-3 h-3 text-purple-400" />
                          <span>{topThree[2].badges}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 right-4 text-5xl font-black text-slate-800/50 select-none">
                        3
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-[#161E2E]/50 border border-slate-700/50 rounded-2xl overflow-hidden backdrop-blur-sm"
            >
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-700/50 text-slate-400 font-medium text-sm">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-6 md:col-span-5">
                  {t.leaderboard.user}
                </div>
                <div className="col-span-3 md:col-span-2 text-center">
                  {t.leaderboard.xp}
                </div>
                <div className="col-span-2 hidden md:block text-center">
                  {t.leaderboard.streak}
                </div>
                <div className="col-span-2 hidden md:block text-center">
                  {t.leaderboard.badges}
                </div>
              </div>

              <div className="divide-y divide-slate-800/50">
                {restUsers.map((user, index) => {
                  const rank = index + 4;
                  const isMe = user.id === currentUserId;
                  const rankInfo = getRankTitle(user.xp);

                  return (
                    <div
                      key={user.id}
                      className={`grid grid-cols-12 gap-4 p-4 items-center transition-colors hover:bg-slate-800/30 ${
                        isMe ? "bg-primary/5 border-l-2 border-primary" : ""
                      }`}
                    >
                      <div className="col-span-1 text-center font-bold text-slate-500">
                        {rank}
                      </div>
                      <div className="col-span-6 md:col-span-5 flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full bg-slate-700 overflow-hidden flex-shrink-0">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt={user.name || "User"}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-white text-sm">
                              {user.name?.[0] || "U"}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-white font-medium truncate flex items-center gap-2">
                            {user.name}
                            {isMe && (
                              <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                                {t.leaderboard.yours}
                              </span>
                            )}
                          </div>
                          <div className={`text-xs ${rankInfo.color}`}>
                            {rankInfo.title}
                          </div>
                        </div>
                      </div>
                      <div className="col-span-3 md:col-span-2 text-center font-bold text-amber-400">
                        {user.xp}
                      </div>
                      <div className="col-span-2 hidden md:block text-center">
                        <div className="inline-flex items-center gap-1 text-slate-300">
                          <Flame className="w-4 h-4 text-orange-500" />
                          {user.streak}
                        </div>
                      </div>
                      <div className="col-span-2 hidden md:block text-center">
                        <div className="inline-flex items-center gap-1 text-slate-300">
                          <Award className="w-4 h-4 text-purple-500" />
                          {user.badges}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
