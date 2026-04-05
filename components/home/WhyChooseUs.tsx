"use client";

import { Rocket, ShieldCheck, Cpu } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function WhyChooseUs() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Rocket,
      title: t.home.whyChooseUs.items[0].title,
      description: t.home.whyChooseUs.items[0].description,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      ring: "ring-blue-500/20",
    },
    {
      icon: ShieldCheck,
      title: t.home.whyChooseUs.items[1].title,
      description: t.home.whyChooseUs.items[1].description,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      ring: "ring-purple-500/20",
    },
    {
      icon: Cpu,
      title: t.home.whyChooseUs.items[2].title,
      description: t.home.whyChooseUs.items[2].description,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      ring: "ring-cyan-500/20",
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            {t.home.whyChooseUs.title}
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            {t.home.whyChooseUs.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-lg border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.1)] hover:-translate-y-2 transition-all duration-300 group"
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ring-1 ${feature.bg} ${feature.ring} group-hover:bg-opacity-20 transition-all`}
              >
                <feature.icon className={`w-7 h-7 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-bold mb-4 text-white group-hover:text-blue-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
