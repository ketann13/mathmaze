"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { getBlock } from "@/blocks/registry";
import { snapToStep } from "@/blocks/shared/schema";
import { defaultParams, type ParamValue, type ParamValues } from "@/blocks/types";
import { fillPlaceholders, type Scene } from "@/engine/spec";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { ParamControls } from "./ParamControls";
import { paramsAtBeatStart, runActions } from "./timeline";

type Phase = "predict" | "beats" | "free";

/**
 * Manim's Flash: 12 short yellow lines burst out from a point and fade (ShowPassingFlash).
 * Drawn around its parent's centre. Hidden under reduced motion.
 */
function Flash() {
  const lines = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x1: Math.cos(a) * 14, y1: Math.sin(a) * 14, x2: Math.cos(a) * 30, y2: Math.sin(a) * 30 };
  });
  return (
    <svg aria-hidden viewBox="-40 -40 80 80" className="flash pointer-events-none absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2">
      {lines.map((l, i) => (
        <line key={i} {...l} pathLength={1} />
      ))}
    </svg>
  );
}

/** Caption with its numbers picked out in yellow, the way Manim colours the key values. */
function Caption({ text }: { text: string }) {
  const parts = text.split(/(−?\d[\d,.]*\d%?|−?\d%?)/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-yellow">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Chip({ children, tone = "brand" }: { children: ReactNode; tone?: "brand" | "green" | "muted" }) {
  const toneClass =
    tone === "brand" ? "text-blue" : tone === "green" ? "text-green" : "text-muted";
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 text-xs font-semibold tracking-[0.14em] uppercase ${toneClass}`}>
      {children}
    </span>
  );
}

const icon = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Elements that handle Enter/Space themselves. */
const INTERACTIVE = "button, a, input, select, textarea, [role=switch], [contenteditable=true]";

/**
 * Runs a validated scene: predict → guided beats → free play.
 * Generic: everything block-specific comes from the registry.
 */
export function Player({ scene }: { scene: Scene }) {
  const block = getBlock(scene.block.type);
  if (!block) throw new Error(`Unknown block: ${scene.block.type}`);
  const { Component, Panel } = block;
  const props = scene.block.props;
  const beats = scene.beats;
  const lastBeat = beats.length - 1;

  const metas = useMemo(() => block.params(props), [block, props]);
  const defaults = useMemo(() => defaultParams(metas), [metas]);
  /** Captions with `{readout}` placeholders filled from the params at the END of each beat. */
  const captions = useMemo(
    () => beats.map((b, i) => fillPlaceholders(b.caption, block.readouts(props, paramsAtBeatStart(beats, defaults, i + 1)))),
    [beats, block, props, defaults],
  );
  const { unlockedParams, allowCustomExpression, challenge } = scene.freePlay;
  const unlocked = useMemo(
    () => [
      // Typed expressions first ("f(x) ="), then sliders and toggles.
      ...(allowCustomExpression ? metas.filter((m) => m.kind === "expression") : []),
      ...metas.filter((m) => m.kind !== "expression" && unlockedParams.includes(m.id)),
    ],
    [metas, unlockedParams, allowCustomExpression],
  );

  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("predict");
  const [beat, setBeat] = useState(0);
  const [run, setRun] = useState(0); // bumped to (re)start the current beat
  const [params, setParams] = useState<ParamValues>(defaults);
  const [highlighted, setHighlighted] = useState<string[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const paramsRef = useRef(params);

  function setParam(id: string, value: ParamValue) {
    paramsRef.current = { ...paramsRef.current, [id]: value };
    setParams(paramsRef.current);
  }

  function replaceParams(next: ParamValues) {
    paramsRef.current = next;
    setParams(next);
  }

  function startBeat(index: number) {
    replaceParams(paramsAtBeatStart(beats, defaults, index));
    setHighlighted([]);
    setBeat(index);
    setPhase("beats");
    setRun((r) => r + 1);
  }

  function goFree() {
    replaceParams(paramsAtBeatStart(beats, defaults, beats.length));
    setHighlighted([]);
    setPhase("free");
  }

  /** Hand over control mid-lesson: keep this step's values (snapped to their steps) and unlock everything. */
  function takeControl() {
    const snapped = { ...paramsRef.current };
    for (const m of metas) {
      if (m.kind === "number" && typeof snapped[m.id] === "number") {
        snapped[m.id] = snapToStep(snapped[m.id] as number, m.min, m.max, m.step);
      }
    }
    replaceParams(snapped);
    setHighlighted([]);
    setPhase("free");
  }

  const next = () => (beat < lastBeat ? startBeat(beat + 1) : goFree());
  const back = () => beat > 0 && startBeat(beat - 1);

  // Play the current beat's actions. Restarted by Next / Back / Replay (run changes).
  useEffect(() => {
    if (phase !== "beats") return;
    const controller = new AbortController();
    void runActions(beats[beat].actions, {
      getParams: () => paramsRef.current,
      setParam,
      highlight: (t) => setHighlighted((h) => (h.includes(t) ? h : [...h, t])),
      reducedMotion,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [phase, beat, run, beats, reducedMotion]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const target = e.target instanceof Element ? e.target : null;
    const isActivate = e.key === "Enter" || e.key === " ";
    if (isActivate && target?.closest(INTERACTIVE)) return; // let the focused control handle it
    if (e.key === "ArrowLeft" && target?.closest("input, select, textarea")) return;

    if (phase === "predict" && isActivate && choice !== null) {
      e.preventDefault();
      startBeat(0);
    } else if (phase === "beats" && isActivate) {
      e.preventDefault();
      next();
    } else if (phase === "beats" && e.key === "ArrowLeft") {
      e.preventDefault();
      back();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const mode = phase === "free" ? "free" : "beats";
  // Blocks may only change params by direct manipulation in free play.
  const blockSetParam = phase === "free" ? setParam : () => {};
  const view = { props, params, highlighted, mode, setParam: blockSetParam } as const;
  const { predict } = scene;
  const answered = choice !== null;
  const gotItRight = choice === predict.correctIndex;

  // Progress through the lesson: the guess, each step, then play.
  const progress = phase === "predict" ? 0 : phase === "beats" ? (beat + 1) / (beats.length + 1) : 1;

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr] lg:gap-6">
      {/* Board. Fits under the title on a laptop, and stays in view while the controls scroll
          past it (on phones once the guess is made). */}
      <section
        aria-label="Visualization"
        className={`card h-[300px] animate-fade-up overflow-hidden bg-board ${
          phase === "predict" ? "relative" : `sticky top-2 z-10 max-h-[45dvh] ${phase === "free" ? "free-play" : ""}`
        } sm:h-[420px] lg:sticky lg:top-4 lg:row-span-2 lg:h-[clamp(400px,calc(100dvh-12.5rem),820px)] lg:max-h-none lg:self-start`}
      >
        <Component {...view} />
        {phase === "predict" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/75 backdrop-blur-[2px]">
            <div className="flex animate-fade-up flex-col items-center gap-3 px-6 text-center">
              <span aria-hidden className="grid size-12 place-items-center text-yellow">
                <svg viewBox="0 0 24 24" className="size-7" {...icon}>
                  <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
                </svg>
              </span>
              <p className="font-display text-2xl text-ink">Make a guess first. Then watch.</p>
            </div>
          </div>
        )}
      </section>

      {/* Lesson card: progress, then the guess / step / play controls */}
      <div className="card relative flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div
            className="h-1 flex-1 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div
              className="relative h-full rounded-full bg-blue transition-[width] duration-1000 [transition-timing-function:var(--smooth)]"
              style={{ width: `${Math.max(progress * 100, 4)}%` }}
            >
              
            </div>
          </div>
        </div>

        {phase === "predict" && (
          <>
            <div className="flex flex-col gap-2">
              <Chip>Quick guess</Chip>
              <h2 className="font-display text-2xl leading-snug sm:text-[1.7rem]">{predict.question}</h2>
            </div>
            <div className="flex flex-col gap-2.5" role="group" aria-label="Options">
              {predict.options.map((option, i) => {
                const isCorrect = i === predict.correctIndex;
                const isChosen = i === choice;
                const state = !answered ? "idle" : isCorrect ? "right" : isChosen ? "wrong" : "faded";
                const anim = answered && isChosen ? (isCorrect ? "animate-pop" : "animate-shake") : "";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={answered}
                    aria-pressed={isChosen}
                    onClick={() => setChoice(i)}
                    data-state={state}
                    className={`option ${anim}`}
                  >
                    <span
                      aria-hidden
                      className={`relative grid size-8 shrink-0 place-items-center rounded-full border font-display text-base ${
                        state === "right"
                          ? "border-green bg-green text-black"
                          : state === "wrong"
                            ? "border-red bg-red text-black"
                            : "border-[#3a3a3e] text-muted"
                      }`}
                    >
                      {state === "right" ? "✓" : state === "wrong" ? "✗" : String.fromCharCode(65 + i)}
                      {state === "right" && isChosen && <Flash />}
                    </span>
                    <span className="flex-1">{option}</span>
                    {answered && isCorrect && <span className="sr-only">correct</span>}
                    {answered && isChosen && !isCorrect && <span className="sr-only">your guess</span>}
                  </button>
                );
              })}
            </div>
            {answered ? (
              <>
                
                <div
                  role="status"
                  className={`flex animate-fade-up items-start gap-3 rounded-2xl p-3 ${
                    gotItRight ? "border-l-2 border-green bg-green/8 text-green" : "border-l-2 border-yellow bg-yellow/8 text-yellow"
                  }`}
                >
                  <span aria-hidden className="font-display text-lg italic">
                    {gotItRight ? "Nice!" : "Hmm."}
                  </span>
                  <span className="font-display text-lg leading-snug text-ink">{gotItRight ? predict.ifRight : predict.ifWrong}</span>
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={() => startBeat(0)}
                  className={`btn ${gotItRight ? "btn-success" : "btn-primary"} w-full`}
                >
                  Show me
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => startBeat(0)}
                className="min-h-11 self-start px-1 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Skip
              </button>
            )}
          </>
        )}

        {phase === "beats" && (
          <>
            <div className="flex items-center justify-between gap-3">
              <Chip>
                Step {beat + 1} of {beats.length}
              </Chip>
              <div className="flex gap-1.5" aria-hidden>
                {beats.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      i === beat ? "w-6 bg-blue" : i < beat ? "w-2 bg-blue/50" : "w-2 bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
            <p
              key={`${beat}-${run}`}
              aria-live="polite"
              className="min-h-[4.5em] animate-fade-up font-display text-2xl leading-snug sm:text-[1.75rem]"
            >
              <Caption text={captions[beat]} />
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={back} disabled={beat === 0} className="btn btn-secondary" aria-label="Back">
                <svg viewBox="0 0 24 24" className="size-5" {...icon}>
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>
              <button type="button" onClick={() => startBeat(beat)} className="btn btn-secondary" aria-label="Replay">
                <svg viewBox="0 0 24 24" className="size-5" {...icon}>
                  <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5" />
                </svg>
              </button>
              <button type="button" onClick={next} className="btn btn-primary flex-1">
                {beat < lastBeat ? "Next" : "Your turn"}
              </button>
            </div>
            <button type="button" onClick={takeControl} className="btn btn-secondary">
              Try it yourself
            </button>
            <p className="hidden text-xs text-muted sm:block">
              <kbd className="rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono">Enter</kbd> next ·{" "}
              <kbd className="rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono">←</kbd> back
            </p>
          </>
        )}

        {phase === "free" && (
          <div className="flex animate-fade-up flex-col gap-4">
            {/* Back to the guess: predict → observe → explain. Only if they guessed. */}
            {answered && (
              <p className="text-sm leading-relaxed text-muted">
                You guessed <span className={gotItRight ? "text-green" : "text-yellow"}>{predict.options[choice]}</span>
                {gotItRight ? (
                  <> — and that&apos;s what happened.</>
                ) : (
                  <>
                    . It was <span className="text-green">{predict.options[predict.correctIndex]}</span>.
                  </>
                )}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Chip tone="green">Your turn</Chip>
              {challenge ? (
                <h2 className="font-display text-2xl leading-snug">{challenge}</h2>
              ) : (
                <h2 className="font-display text-3xl">Play with it</h2>
              )}
              <p className="text-sm text-muted">Move a slider or type a number. A point on the board with a halo can be dragged.</p>
            </div>
            <ParamControls metas={unlocked} values={params} onChange={setParam} />
            <button type="button" onClick={() => startBeat(0)} className="btn btn-secondary">
              Replay explanation
            </button>
          </div>
        )}
      </div>

      {/* Block readout */}
      {Panel && phase !== "predict" && (
        <aside aria-label="Numbers" className="card animate-fade-up p-4 sm:p-5">
          <Panel {...view} />
        </aside>
      )}
    </div>
  );
}
