"use client";

import { ArrowRight, Monitor, Network, Cpu, Server } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useLanguage } from "../../context/LanguageContext";

export default function CourseHighlights() {
  const { t, getLocalizedLevel } = useLanguage();

  const IconMap: Record<string, React.ElementType> = {
    Monitor: Monitor,
    Network: Network,
    Cpu: Cpu,
    Server: Server,
  };

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
            {t.home.highlights.title}
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {t.home.highlights.items.map((course, index) => {
            const IconComponent = course.icon ? IconMap[course.icon] : Monitor;

            return (
              <Link
                href={course.link || "/learn"}
                key={index}
                className="block group"
              >
                <div
                  className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-[0_0_20px_rgba(0,163,255,0.2)] hover:shadow-[0_0_30px_rgba(0,163,255,0.4)] transition-all duration-300 cursor-pointer hover:-translate-y-1 relative overflow-hidden h-full flex flex-col"
                  style={{ "--color-cyan": "#06B6D4" } as React.CSSProperties}
                >
                  {/* Hover Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative z-10 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center ring-1 ring-cyan-500/20 group-hover:bg-cyan-500/20 transition-colors">
                        <IconComponent className="w-6 h-6 text-cyan-400" />
                      </div>
                      <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        {getLocalizedLevel(course.level)}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-cyan-400 transition-colors">
                      {course.title}
                    </h3>

                    <p className="text-slate-400 mb-8 leading-relaxed flex-grow">
                      {course.description}
                    </p>

                    <div className="flex items-center text-cyan-400 font-bold group-hover:translate-x-2 transition-transform duration-300">
                      {t.common.startLearning}{" "}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/learn"
            className="inline-flex items-center text-cyan-400 hover:text-cyan-300 font-semibold transition-colors gap-2"
          >
            {t.common.viewDetails} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
