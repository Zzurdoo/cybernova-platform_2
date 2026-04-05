"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Helper to prevent hydration mismatch
function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

export function ConditionalNavbar() {
  const mounted = useMounted();
  const pathname = usePathname();

  // On server/hydration, render navbar by default (or whatever matches your common SSR path)
  if (!mounted) return <Navbar />;

  const segments = pathname?.split("/").filter(Boolean) || [];
  const isCoursePlayer = segments.length >= 4 && segments[0] === "learn";

  if (pathname?.startsWith("/core-panel") || isCoursePlayer) {
    return null;
  }
  return <Navbar />;
}

export function ConditionalFooter() {
  const mounted = useMounted();
  const pathname = usePathname();

  if (!mounted) return <Footer />;

  const segments = pathname?.split("/").filter(Boolean) || [];
  const isCoursePlayer = segments.length >= 4 && segments[0] === "learn";

  if (pathname?.startsWith("/core-panel") || isCoursePlayer) {
    return null;
  }
  return <Footer />;
}

export function ConditionalMain({ children }: { children: React.ReactNode }) {
  const mounted = useMounted();
  const pathname = usePathname();

  // Default padding on server to match most common routes
  if (!mounted) return <main className="flex-grow pt-24">{children}</main>;

  const isCorePanel = pathname?.startsWith("/core-panel");
  const segments = pathname?.split("/").filter(Boolean) || [];
  const isCoursePlayer = segments.length >= 4 && segments[0] === "learn";
  const noPadding = isCorePanel || isCoursePlayer;

  return (
    <main className={noPadding ? (isCoursePlayer ? "flex-grow h-screen overflow-hidden" : "flex-grow min-h-screen overflow-y-auto") : "flex-grow pt-24"}>
      {children}
    </main>
  );
}
