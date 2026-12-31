"use client";
/* Phase 0 PWA (live 2026-12-31) — mounted once in app/layout.tsx.
   Loads /pwa.js (shared install logic) and bridges GA through the existing
   consent-gated trackGa. Value moment is dispatched from AnalyticsTracker
   when Lesson 1 completes (see INTEGRATION.md). */
import { useEffect } from "react";
import { trackGa } from "@/lib/ga4";

declare global {
  interface Window {
    nizPwaTrack?: (name: string, params?: Record<string, unknown>) => boolean;
  }
}

export function PwaInstall() {
  useEffect(() => {
    window.nizPwaTrack = (name, params) => trackGa(name, params ?? {});
    const s = document.createElement("script");
    s.src = "/pwa.js";
    s.dataset.site = "academy";
    s.defer = true;
    document.body.appendChild(s);
    return () => {
      s.remove();
    };
  }, []);
  return null;
}
