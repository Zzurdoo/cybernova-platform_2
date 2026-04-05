"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

declare global {
  interface Window {
    VANTA: any;
    THREE: any;
  }
}

export default function VantaBackground() {
  const pathname = usePathname();
  const vantaRef = useRef<HTMLDivElement>(null);
  const [vantaEffect, setVantaEffect] = useState<any>(null);
  const [scriptsLoaded, setScriptsLoaded] = useState({
    three: false,
    vanta: false,
  });

  // Show only on the home page
  const shouldRender = pathname === "/";

  useEffect(() => {
    if (shouldRender) {
      const originalBodyBg = document.body.style.backgroundColor;
      document.body.style.backgroundColor = "transparent";

      return () => {
        document.body.style.backgroundColor = originalBodyBg;
      };
    }
  }, [shouldRender]);

  // Vanta Effect Logic - always call this hook, guard logic inside
  useEffect(() => {
    if (!shouldRender) return;

    // 1. Check if scripts are loaded (either via state or global window)
    const threeLoaded =
      scriptsLoaded.three || (typeof window !== "undefined" && window.THREE);
    const vantaLoaded =
      scriptsLoaded.vanta || (typeof window !== "undefined" && window.VANTA);

    if (!threeLoaded || !vantaLoaded) return;

    // Ensure THREE is globally available before Vanta runs
    if (!window.THREE && threeLoaded) {
      return;
    }

    // 2. Prevent duplicate initialization
    if (!vantaEffect && vantaRef.current && window.VANTA) {
      try {
        const effect = window.VANTA.NET({
          el: vantaRef.current,
          THREE: window.THREE,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: typeof window !== "undefined" ? window.innerHeight : 200.0,
          minWidth: typeof window !== "undefined" ? window.innerWidth : 200.0,
          scale: 1.0,
          scaleMobile: 0.8,
          color: 0x00a3ff,
          backgroundColor: 0x020617,
          points: 10.0,
          maxDistance: 20.0,
          spacing: 16.0,
        });
        setVantaEffect(effect);
      } catch (error) {
        console.error("Failed to initialize Vanta effect:", error);
      }
    }

    // 3. Cleanup on unmount or dependency change
    return () => {
      if (vantaEffect) {
        vantaEffect.destroy();
        setVantaEffect(null);
      }
    };
  }, [shouldRender, scriptsLoaded, vantaEffect]);

  // Early return AFTER all hooks
  if (!shouldRender) return null;

  return (
    <>
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js"
        strategy="afterInteractive"
        onLoad={() => {
          setScriptsLoaded((prev) => ({ ...prev, three: true }));
        }}
      />
      <Script
        src="https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.net.min.js"
        strategy="lazyOnload"
        onLoad={() => {
          setScriptsLoaded((prev) => ({ ...prev, vanta: true }));
        }}
      />
      <div
        key={pathname} // Force re-render on route change to fix hydration issues
        ref={vantaRef}
        className="fixed inset-0 z-[-1] pointer-events-none"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: -1,
        }}
      />
    </>
  );
}
