"use client";

import { useEffect, useState } from "react";
import type { AnimationEvent } from "react";
import { A_PATH, MARK_VIEWBOX, V_PATH } from "@/components/brand/veyora-mark";

// Safety net if the exit animation never reports back (about 1.4 s of animation).
const FALLBACK_MS = 2500;

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => setVisible(false),
      reduced ? 0 : FALLBACK_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    // Child animations bubble up; only the overlay's own exit counts.
    if (event.target === event.currentTarget) setVisible(false);
  }

  return (
    <div
      aria-hidden="true"
      onAnimationEnd={handleAnimationEnd}
      className="splash fixed inset-0 z-[100] flex items-center justify-center bg-[#121416] text-[#eceef0]"
    >
      <svg viewBox={MARK_VIEWBOX} fill="currentColor" className="splash-mark w-28">
        <g className="splash-enter-a">
          <path d={A_PATH} fillRule="evenodd" />
        </g>
        <g className="splash-enter-v">
          <g className="splash-bounce">
            <path d={V_PATH} />
          </g>
        </g>
      </svg>
    </div>
  );
}