import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { colors } from "@/config";
import { HANDMADE_SCENES } from "@/scenes";

type Look = { color: string; icon: (color: string) => ReactNode; topic: string };

const line = (color: string, width = 2.2) =>
  ({ stroke: color, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }) as const;

/** A tiny board for each block: grid, axis and the block's shape, in Manim colours. */
function MiniBoard({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 48" className="h-full w-full">
      {[12, 24, 36].map((y) => (
        <line key={`h${y}`} x1="0" x2="64" y1={y} y2={y} stroke={colors.grid} strokeWidth="0.8" />
      ))}
      {[16, 32, 48].map((x) => (
        <line key={`v${x}`} x1={x} x2={x} y1="0" y2="48" stroke={colors.grid} strokeWidth="0.8" />
      ))}
      {children}
    </svg>
  );
}

const LOOKS: Record<string, Look> = {
  "growth-compare": {
    color: colors.green,
    topic: "Algorithms",
    icon: (c) => (
      <MiniBoard>
        <path d="M6 42 L58 30" {...line(colors.blue)} />
        <path d="M6 42 C30 42 44 30 58 6" {...line(c)} />
      </MiniBoard>
    ),
  },
  "function-plotter": {
    color: colors.blue,
    topic: "Calculus",
    icon: (c) => (
      <MiniBoard>
        <path d="M6 8 C18 44 40 44 58 6" {...line(c)} />
        <path d="M14 42 L54 22" {...line(colors.green, 1.8)} />
        <circle cx="34" cy="32" r="2.6" fill={colors.ink} />
      </MiniBoard>
    ),
  },
  "vectors-2d": {
    color: colors.yellow,
    topic: "Linear algebra",
    icon: () => (
      <MiniBoard>
        <path d="M8 40 L38 30" {...line(colors.blue)} />
        <path d="M38 30 L46 10" {...line(colors.yellow)} />
        <path d="M8 40 L46 10" {...line(colors.red)} />
      </MiniBoard>
    ),
  },
  "unit-circle": {
    color: colors.yellow,
    topic: "Trigonometry",
    icon: (c) => (
      <MiniBoard>
        <circle cx="16" cy="24" r="11" {...line(colors.ink, 1.6)} />
        <path d="M16 24 L24 16.5 L24 24" {...line(c, 1.8)} />
        <path d="M30 24 C34 12 38 12 42 24 S50 36 54 24" {...line(c)} />
      </MiniBoard>
    ),
  },
};

const FALLBACK: Look = { color: colors.blue, topic: "Math", icon: () => <MiniBoard>{null}</MiniBoard> };

type SceneInfo = { id: string; title: string; beats: unknown[]; block: { type: string } };

export function visualizeHref(q: string) {
  return `/visualize?q=${encodeURIComponent(q)}`;
}

/** One card per handmade scene: a little Manim-style board, the topic and the title. */
export function LessonCards({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`} aria-label="Lessons">
      {HANDMADE_SCENES.map(({ spec, example }, i) => {
        const s = spec as SceneInfo;
        const look = LOOKS[s.block.type] ?? FALLBACK;
        return (
          <li key={s.id} className="animate-fade-up" style={{ animationDelay: `${300 + i * 120}ms` }}>
            <Link
              href={visualizeHref(example)}
              className="card group flex h-full items-center gap-4 p-3 transition-colors duration-300 hover:border-[color:var(--c)]"
              style={{ "--c": look.color } as CSSProperties}
            >
              <span aria-hidden className="h-16 w-20 shrink-0 overflow-hidden rounded-md border border-line bg-black">
                {look.icon(look.color)}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs font-semibold tracking-wide uppercase" style={{ color: look.color }}>
                  {look.topic}
                </span>
                <span className="font-display text-xl leading-tight text-ink">{s.title}</span>
                <span className="text-sm text-muted">{s.beats.length} steps</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
