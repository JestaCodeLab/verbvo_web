"use client";

import { useEffect, useRef } from "react";

/**
 * Clears a sign-in form when the person leaves its page, so what they typed (a password, a code) isn't there when they
 * come back. That covers closing or navigating away, the Back button bringing the page up from the browser's cache, and
 * the app keeping a hidden copy of the page it just left.
 */
export function useResetOnLeave(reset: () => void) {
  const latest = useRef(reset);
  useEffect(() => {
    latest.current = reset;
  });

  useEffect(() => {
    const clear = () => latest.current();
    const back = (e: PageTransitionEvent) => e.persisted && clear();
    window.addEventListener("pagehide", clear);
    window.addEventListener("pageshow", back);
    return () => {
      window.removeEventListener("pagehide", clear);
      window.removeEventListener("pageshow", back);
      clear(); // the page was unmounted, or hidden while another one is shown
    };
  }, []);
}
