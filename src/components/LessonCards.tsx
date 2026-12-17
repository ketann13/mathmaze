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
  "matrix-transform": {
    color: colors.green,
    topic: "Linear algebra",
    icon: (c) => (
      <MiniBoard>
        {[-24, -8, 8, 24].map((d) => (
          <path key={d} d={`M${14 + d} 44 L${34 + d} 4 M${4} ${30 + d / 2} L60 ${18 + d / 2}`} {...line(colors.brandDark, 1.2)} />
        ))}
        <path d="M24 32 L50 22" {...line(c, 2.8)} />
        <path d="M24 32 L36 10" {...line(colors.red, 2.8)} />
      </MiniBoard>
    ),
  },
  "dot-product": {
    color: colors.green,
    topic: "Linear algebra",
    icon: (c) => (
      <MiniBoard>
        <path d="M8 38 L58 38" {...line(colors.blue)} />
        <path d="M8 38 L40 10" {...line(colors.yellow)} />
        <path d="M40 10 L40 38" {...line(colors.ink, 1.2)} strokeDasharray="3 3" />
        <path d="M9 38 L40 38" {...line(c, 5)} />
      </MiniBoard>
    ),
  },
  "fraction-bars": {
    color: colors.yellow,
    topic: "Fractions",
    icon: (c) => (
      <MiniBoard>
        <rect x="6" y="8" width="26" height="12" fill={colors.blue} fillOpacity="0.8" />
        <rect x="6" y="28" width="17.3" height="12" fill={c} fillOpacity="0.8" />
        <path d="M6 8 H58 V20 H6 Z M32 8 V20 M6 28 H58 V40 H6 Z M23.3 28 V40 M40.7 28 V40" {...line(colors.ink, 1.4)} />
      </MiniBoard>
    ),
  },
  "riemann-area": {
    color: colors.teal,
    topic: "Calculus",
    icon: (c) => (
      <MiniBoard>
        {[4, 8, 14, 22, 32].map((h, i) => (
          <rect key={h} x={10 + i * 9} y={42 - h} width="8" height={h} fill={i < 3 ? colors.blue : c} fillOpacity="0.75" />
        ))}
        <path d="M6 41 C28 38 46 26 57 4" {...line(colors.ink)} />
      </MiniBoard>
    ),
  },
  "pythagoras": {
    color: colors.red,
    topic: "Geometry",
    icon: (c) => (
      <MiniBoard>
        <path d="M14 6 H50 V42 H14 Z" {...line(colors.ink, 1.4)} />
        <path d="M29 42 L50 27 L35 6 L14 21 Z" fill={c} fillOpacity="0.55" stroke={c} strokeWidth="1.6" />
      </MiniBoard>
    ),
  },
  "chance-bars": {
    color: colors.yellow,
    topic: "Probability",
    icon: (c) => (
      <MiniBoard>
        <rect x="9" y="26" width="13" height="16" fill={colors.blue} fillOpacity="0.7" />
        <rect x="25.5" y="10" width="13" height="32" fill={colors.blue} fillOpacity="0.7" />
        <rect x="42" y="26" width="13" height="16" fill={c} />
      </MiniBoard>
    ),
  },
  "long-run": {
    color: colors.yellow,
    topic: "Probability",
    icon: (c) => (
      <MiniBoard>
        <path d="M4 24 H60" {...line(colors.blue, 1.6)} strokeDasharray="4 4" />
        <path d="M4 42 L8 8 L13 30 L18 12 L24 20 L30 17 L37 23 L44 21 L52 25 L60 24" {...line(c)} />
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
