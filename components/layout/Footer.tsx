"use client";

import {
  useLanguage,
} from "../../context/LanguageContext";
import {
  Mail,
  Phone,
  Linkedin as LinkedinIcon,
  Youtube,
  MessageSquare,
  ArrowUp,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function Footer() {
  const { t } = useLanguage();
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScroll(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <footer className="relative bg-slate-950/80 backdrop-blur-md overflow-hidden">
      {/* ── Top gradient hairline ─────────────────────────────────────────── */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-700/50 to-transparent" />
      {/* ── Ambient glow (top-left) ───────────────────────────────────────── */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 max-w-7xl relative z-10 pt-14 pb-6">

        {/* ══ 1. CONTACT CARDS ═══════════════════════════════════════════════ */}
        <div className="flex flex-col sm:flex-row items-stretch gap-3 mb-12 w-full">

          {/* WhatsApp */}
          <a
            href="https://wa.me/994501234567"
            target="_blank"
            rel="noreferrer"
            className="
              flex-1 group flex items-center gap-3 px-4 py-3 rounded-xl
              bg-slate-900/60 border border-white/5
              hover:border-green-500/40
              hover:shadow-[0_0_15px_rgba(34,197,94,0.1)]
              transition-all duration-300
            "
          >
            <div className="
              shrink-0 w-8 h-8 rounded-lg
              bg-green-500/10 flex items-center justify-center
              group-hover:bg-green-500/20 transition-colors duration-300
            ">
              <Phone className="w-4 h-4 text-green-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 leading-none mb-0.5">
                {t.footer.contact.whatsapp.title}
              </p>
              <p className="text-sm font-semibold text-white group-hover:text-green-400 transition-colors duration-300 truncate">
                {t.footer.contact.whatsapp.value}
              </p>
            </div>
          </a>

          {/* Email */}
          <a
            href="mailto:info@nextgen.edu.az"
            className="
              flex-1 group flex items-center gap-3 px-4 py-3 rounded-xl
              bg-slate-900/60 border border-white/5
              hover:border-cyan-500/50
              hover:shadow-[0_0_15px_rgba(6,182,212,0.1)]
              transition-all duration-300
            "
          >
            <div className="
              shrink-0 w-8 h-8 rounded-lg
              bg-cyan-500/10 flex items-center justify-center
              group-hover:bg-cyan-500/20 transition-colors duration-300
            ">
              <Mail className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 leading-none mb-0.5">
                {t.footer.contact.email.title}
              </p>
              <p className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors duration-300 truncate">
                {t.footer.contact.email.value}
              </p>
            </div>
          </a>
        </div>

        {/* ══ 2. MAIN COLUMNS ════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-10 mb-12">

          {/* ── Brand block ──────────────────────────────────────────────── */}
          <div className="space-y-5">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="px-2 py-1 border border-white/80 text-white font-bold text-base leading-none tracking-wide">
                NextGen
              </div>
              <span className="text-base font-medium text-white/90">IT Academy</span>
            </div>

            {/* Description — constrained to 280 px */}
            <p className="text-sm leading-relaxed text-slate-400 max-w-[280px]">
              {t.footer.brand.mission}
            </p>

            {/* Social icons */}
            <div className="flex gap-2.5 pt-1">
              {[
                { Icon: LinkedinIcon, label: "LinkedIn" },
                { Icon: MessageSquare, label: "Discord" },
                { Icon: Youtube, label: "YouTube" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="
                    w-8 h-8 rounded-lg bg-slate-900 border border-white/5
                    flex items-center justify-center
                    text-slate-400 hover:text-white
                    hover:border-slate-600 hover:bg-slate-800
                    transition-all duration-200
                  "
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* ── Link columns (grouped tight) ─────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 w-full">

            {/* Courses */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200 mb-4">
                {t.footer.columns.courses.title}
              </h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/courses/it-essentials", label: t.footer.columns.courses.items.itEssentials },
                  { href: "/courses/ccna-prep",     label: t.footer.columns.courses.items.ccnaPrep },
                  { href: "/courses",               label: t.footer.columns.courses.items.allCourses },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="group/link inline-flex items-center gap-1 text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200">
                      <span className="h-px w-0 bg-cyan-400 group-hover/link:w-3 transition-all duration-200 rounded-full" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200 mb-4">
                {t.footer.columns.company.title}
              </h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/about",   label: t.footer.columns.company.items.about },
                  { href: "/contact", label: t.footer.columns.company.items.contact },
                  { href: "/blog",    label: t.footer.columns.company.items.blog },
                  { href: "/careers", label: t.footer.columns.company.items.careers },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="group/link inline-flex items-center gap-1 text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200">
                      <span className="h-px w-0 bg-cyan-400 group-hover/link:w-3 transition-all duration-200 rounded-full" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200 mb-4">
                {t.footer.columns.support.title}
              </h4>
              <ul className="space-y-2.5">
                {[
                  { href: "/help",    label: t.footer.columns.support.items.help },
                  { href: "/faq",     label: t.footer.columns.support.items.faq },
                  { href: "/privacy", label: t.footer.columns.support.items.privacy },
                  { href: "/terms",   label: t.footer.columns.support.items.terms },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="group/link inline-flex items-center gap-1 text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200">
                      <span className="h-px w-0 bg-cyan-400 group-hover/link:w-3 transition-all duration-200 rounded-full" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

        {/* ══ 3. COPYRIGHT BAR ═══════════════════════════════════════════════ */}
        <div className="
          pt-5 border-t border-slate-800/60
          flex flex-col sm:flex-row justify-between items-center gap-3
        ">
          <p className="text-xs text-slate-500">{t.footer.copyright}</p>

          {/* Back to top — bounces on hover */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className={`
              group flex items-center p-2 min-h-[44px] gap-2
              text-slate-400 hover:text-white
              transition-all duration-300
              ${showScroll ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
            `}
          >
            <span className="text-xs font-medium">{t.footer.scrollToTop}</span>
            <div className="
              w-7 h-7 rounded-lg
              bg-slate-900/80 backdrop-blur-sm border border-white/10
              flex items-center justify-center
              group-hover:border-cyan-500/40
              group-hover:-translate-y-0.5
              hover:shadow-[0_0_10px_rgba(6,182,212,0.15)]
              transition-all duration-200
            ">
              <ArrowUp className="w-3.5 h-3.5 group-hover:animate-bounce" />
            </div>
          </button>
        </div>

      </div>
    </footer>
  );
}
