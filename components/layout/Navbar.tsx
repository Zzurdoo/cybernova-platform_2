"use client";

import { useState, Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signIn, signOut } from "next-auth/react";
import { useLanguage } from "../../context/LanguageContext";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import ProfileDropdown from "./ProfileDropdown";
import ToolsDropdown from "./ToolsDropdown";

export default function Navbar() {
  const { data: session } = useSession();
  const { language, setLanguage, t } = useLanguage();
  const isLoggedIn = !!session;
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Public: Home, Learn, Tools, Forum, Pricing, Blog
  const publicLinks = [
    { name: t.nav.home, href: "/" },
    { name: t.nav.learn, href: "/learn" },
    // Tools is handled separately as a dropdown
    { name: t.nav.forum, href: "/forum" },
    // Leaderboard hidden for public
    { name: t.nav.pricing, href: "/pricing" },
    { name: t.nav.blog, href: "/blog" },
  ];

  // Private: Dashboard, Learn, Tools, Forum, Leaderboard, Blog
  const privateLinks = [
    { name: t.nav.dashboard, href: "/dashboard" },
    { name: t.nav.learn, href: "/learn" },
    // Tools is handled separately
    { name: t.nav.forum, href: "/forum" },
    { name: t.nav.leaderboard, href: "/leaderboard" },
    { name: t.nav.blog, href: "/blog" },
  ];

  const links = isLoggedIn ? privateLinks : publicLinks;

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <motion.nav
        initial={{ y: -30, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="pointer-events-auto relative flex items-center justify-between gap-10 px-8 sm:px-12 py-3 h-20 rounded-[2rem] bg-[#0B0F1A]/85 backdrop-blur-xl border border-slate-700/60 shadow-[0_0_50px_rgba(6,182,212,0.1),0_10px_40px_rgba(0,0,0,0.5)] w-full max-w-7xl"
      >
        {/* Logo Area - Anchored Left */}
        <div className="flex-shrink-0">
          <Link
            href={isLoggedIn ? "/dashboard" : "/"}
            className="font-bold text-xl tracking-wider flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              N
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <span className="text-white text-2xl">NEXT</span>
                <span className="text-primary text-2xl">GEN</span>
                <span className="px-2 py-0.5 rounded text-[12px] font-bold bg-primary/20 text-primary border border-primary/30 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                  BETA
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Links - Centered */}
        <ul className="hidden md:flex flex-1 justify-center items-center gap-10 text-lg font-medium text-gray-300">
          {links.map((link, index) => (
            <Fragment key={link.href}>
              <li>
                <Link
                  href={link.href}
                  className={`relative hover:text-primary transition-colors ${
                    pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href))
                      ? "text-[#06B6D4] font-bold"
                      : ""
                  }`}
                >
                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-block"
                  >
                    {link.name}
                  </motion.span>
                  {(pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href))) && (
                    <motion.div
                      layoutId="navbar-active"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </Link>
              </li>
              {/* Insert Tools Dropdown after Learn (index 1 is Learn in both arrays) */}
              {index === 1 && (
                <li>
                  <ToolsDropdown />
                </li>
              )}
            </Fragment>
          ))}
        </ul>

        {/* Right Side Actions - Anchored Right */}
        <div className="flex items-center gap-4 flex-shrink-0">
          {/* Language Switcher */}
          <div className="hidden md:flex items-center bg-[#0B0F1A]/50 rounded-full p-1 border border-slate-700/50">
            <button
              onClick={() => setLanguage("AZ")}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                language === "AZ"
                  ? "bg-primary text-[#0B0F1A] shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              AZ
            </button>
            <button
              onClick={() => setLanguage("EN")}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                language === "EN"
                  ? "bg-primary text-[#0B0F1A] shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>

          <div className="h-6 w-[1px] bg-slate-700/50 hidden md:block"></div>

          {/* Auth Status */}
          {isLoggedIn ? (
            <div className="hidden md:block">
              <ProfileDropdown user={session?.user || {}} />
            </div>
          ) : (
            <button
              onClick={() => signIn()}
              className="hidden md:block text-sm px-6 py-2.5 rounded-full bg-primary text-[#0B0F1A] font-bold hover:bg-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all"
            >
              {t.nav.login}
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-1 text-white hover:text-primary transition-colors"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            className="absolute top-[calc(100%+8px)] left-0 right-0 bg-[#0B0F1A]/95 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-6 md:hidden flex flex-col gap-6 z-40 max-h-[80vh] overflow-y-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
          >
            {/* Mobile Links */}
            <ul className="flex flex-col gap-4">
              {links.map((link, index) => (
                <Fragment key={link.href}>
                  <li>
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 text-lg font-medium p-2 rounded-lg transition-colors ${
                        pathname === link.href
                          ? "bg-primary/10 text-[#06B6D4]"
                          : "text-gray-300 hover:bg-white/5"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                  {/* Mobile Tools Link - Inserted manually for mobile as well or use Dropdown if compatible */}
                  {index === 1 && (
                    <li>
                      <Link
                        href="/tools/ip-calculator"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 text-lg font-medium p-2 rounded-lg transition-colors ${
                          pathname.startsWith("/tools")
                            ? "bg-primary/10 text-[#06B6D4]"
                            : "text-gray-300 hover:bg-white/5"
                        }`}
                      >
                        {t.nav.tools || "Tools"}
                      </Link>
                    </li>
                  )}
                </Fragment>
              ))}
            </ul>

            <div className="h-px bg-slate-700/50 w-full" />

            {/* Mobile Auth & Lang */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Language</span>
                <div className="flex items-center bg-[#0B0F1A]/50 rounded-full p-1 border border-slate-700/50">
                  <button
                    onClick={() => setLanguage("AZ")}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                      language === "AZ"
                        ? "bg-primary text-[#0B0F1A]"
                        : "text-slate-400"
                    }`}
                  >
                    AZ
                  </button>
                  <button
                    onClick={() => setLanguage("EN")}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all ${
                      language === "EN"
                        ? "bg-primary text-[#0B0F1A]"
                        : "text-slate-400"
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              {isLoggedIn ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {session?.user?.image && (
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-700">
                        <Image
                          src={session.user.image}
                          alt={session.user.name || "User"}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <span className="text-white font-bold">
                      {(session?.user?.name || "Student").split(" ")[0]}
                    </span>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="text-sm text-red-400 hover:text-red-300 font-medium"
                  >
                    {t.nav.logout}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => signIn()}
                  className="w-full py-3 rounded-xl bg-primary text-[#0B0F1A] font-bold hover:bg-cyan-400 transition-all"
                >
                  {t.nav.login}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
