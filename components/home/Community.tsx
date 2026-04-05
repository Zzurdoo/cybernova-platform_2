"use client";

import React from "react";
import Link from "next/link";
import {
  MessageSquare,
  Linkedin,
  Send,
  User,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function Community() {
  const { t } = useLanguage();
  const { discord, linkedin } = t.home.communitySection;

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Discord Card */}
          <div className="p-8 md:p-12 rounded-3xl bg-slate-900/40 backdrop-blur-lg border border-white/10 shadow-[0_0_30px_rgba(99,102,241,0.1)] hover:shadow-[0_0_50px_rgba(99,102,241,0.2)] transition-all duration-500 group relative overflow-hidden">
            {/* Glow Effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-6 ring-1 ring-indigo-500/30">
                  <MessageSquare className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                  {discord.title}
                </h3>
                <p className="text-slate-400 text-lg leading-relaxed mb-8">
                  {discord.description}
                </p>
                <Link
                  href="https://discord.gg/nextgen"
                  target="_blank"
                  className="inline-flex items-center justify-center px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 group-hover:scale-105 active:scale-95 w-full md:w-auto"
                >
                  {discord.button}
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Link>
              </div>

              {/* Chat Preview */}
              <div className="mt-auto bg-black/20 rounded-2xl p-6 border border-white/5 backdrop-blur-sm">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs font-bold border border-green-500/30">
                      NN
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-green-400 text-sm font-bold">
                          {discord.chat.user1}
                        </span>
                        <span className="text-slate-600 text-xs">10:42 AM</span>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {discord.chat.message1}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold border border-blue-500/30">
                      AB
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-blue-400 text-sm font-bold">
                          {discord.chat.user2}
                        </span>
                        <span
                          className="text-xs px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 uppercase tracking-wider font-bold"
                          style={{ fontSize: "0.6rem" }}
                        >
                          BOT
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed">
                        {discord.chat.message2}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LinkedIn Card */}
          <div className="p-8 md:p-12 rounded-3xl bg-slate-900/40 backdrop-blur-lg border border-white/10 shadow-[0_0_30px_rgba(6,182,212,0.1)] hover:shadow-[0_0_50px_rgba(6,182,212,0.2)] transition-all duration-500 group relative overflow-hidden">
            {/* Glow Effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="relative z-10 h-full flex flex-col">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center mb-6 ring-1 ring-cyan-500/30">
                  <Linkedin className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                  {linkedin.title}
                </h3>
                <p className="text-slate-400 text-lg leading-relaxed mb-8">
                  {linkedin.description}
                </p>
                <Link
                  href="https://linkedin.com/company/nextgen"
                  target="_blank"
                  className="inline-flex items-center justify-center px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-cyan-500/25 group-hover:scale-105 active:scale-95 w-full md:w-auto"
                >
                  {linkedin.button}
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Link>
              </div>

              {/* Success Story */}
              <div className="mt-auto bg-black/20 rounded-2xl p-6 border border-white/5 backdrop-blur-sm relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border border-white/10">
                      <User className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-bold">
                        {linkedin.successStory.name}
                      </h4>
                      <span className="text-cyan-400 text-xs font-medium">
                        Student
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed mb-4 italic">
                    "{linkedin.successStory.message}"
                  </p>
                  <div className="pl-4 border-l-2 border-cyan-500/30">
                    <p className="text-cyan-400 text-xs font-bold mb-1">
                      NextGen Academy
                    </p>
                    <p className="text-slate-400 text-sm">
                      {linkedin.successStory.reply}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
