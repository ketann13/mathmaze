"use client";

import { useEffect, useState } from "react";
import { colors } from "@/config";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

const LINES = ["Picking the right picture", "Checking the math", "Writing the steps"];
const LINE_MS = 2600;

/**
 * The board while a scene is being written: one curve slowly drawing itself on the grid,
 * and a line that changes every few seconds. No spinners. Under reduced motion the curve
 * is simply drawn and the text stays put.
 */
export function GeneratingBoard({ question }: { question: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => setLine((i) => (i + 1) % LINES.length), LINE_MS);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const text = reducedMotion ? "Building your scene" : LINES[line];

  return (
    <>
      <div className="flex flex-col gap-1">
        <div aria-hidden className="h-10 w-2/3 max-w-md rounded-xl bg-line/60 sm:h-12" />
        <p className="text-sm text-muted break-words">You asked: “{question}”</p>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-6">
        <section
          aria-label="Building your scene"
          className="card relative flex h-[300px] flex-col items-center justify-center overflow-hidden bg-board sm:h-[420px] lg:h-auto lg:min-h-[560px]"
        >
          <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" aria-hidden>
            {[40, 80, 120, 160, 200].map((y) => (
              <line key={`h${y}`} x1="0" x2="400" y1={y} y2={y} stroke={colors.grid} strokeWidth="0.8" opacity="0.7" />
            ))}
            {[50, 100, 150, 200, 250, 300, 350].map((x) => (
              <line key={`v${x}`} x1={x} x2={x} y1="0" y2="240" stroke={colors.grid} strokeWidth="0.8" opacity="0.7" />
            ))}
            <line x1="0" x2="400" y1="160" y2="160" stroke={colors.ink} strokeWidth="1.2" opacity="0.6" />
            <line x1="50" x2="50" y1="0" y2="240" stroke={colors.ink} strokeWidth="1.2" opacity="0.6" />
            <path
              className="thinking-curve"
              pathLength={1}
              d="M50 160 C 110 160, 130 70, 180 80 S 250 190, 300 130 S 350 40, 380 50"
              stroke={colors.blue}
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <p
            key={text}
            role="status"
            aria-live="polite"
            className="relative mt-6 mb-auto animate-fade-up rounded bg-black/80 px-3 py-1 font-display text-xl text-ink sm:text-2xl"
          >
            {text}…
          </p>
        </section>
        <div aria-hidden className="card hidden h-48 lg:block" />
      </div>
    </>
  );
}
