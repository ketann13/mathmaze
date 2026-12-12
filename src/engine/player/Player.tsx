"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { getBlock } from "@/blocks/registry";
import { defaultParams, type ParamValue, type ParamValues } from "@/blocks/types";
import type { Scene } from "@/engine/spec";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { ParamControls } from "./ParamControls";
import { paramsAtBeatStart, runActions } from "./timeline";

type Phase = "predict" | "beats" | "free";

const primaryBtn =
  "min-h-11 rounded-xl bg-yellow px-5 font-semibold text-bg transition hover:brightness-105 active:translate-y-px";
const secondaryBtn =
  "min-h-11 rounded-xl border border-line px-4 text-sm text-ink transition-colors hover:border-muted disabled:cursor-not-allowed disabled:opacity-40";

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
  const { unlockedParams, allowCustomExpression } = scene.freePlay;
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

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr] lg:gap-6">
      {/* Board */}
      <section
        aria-label="Visualization"
        className="relative h-[300px] overflow-hidden rounded-2xl border border-line bg-board sm:h-[420px] lg:row-span-2 lg:h-auto lg:min-h-[540px]"
      >
        <Component {...view} />
        {phase === "predict" && (
          <div className="absolute inset-0 flex items-center justify-center bg-board/70 backdrop-blur-[2px]">
            <p className="px-6 text-center text-muted">Make a guess first. Then watch.</p>
          </div>
        )}
      </section>

      {/* Caption + controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4">
        {phase === "predict" && (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-yellow">Quick guess</p>
              <h2 className="font-display text-xl leading-snug">{predict.question}</h2>
            </div>
            <div className="flex flex-col gap-2" role="group" aria-label="Options">
              {predict.options.map((option, i) => {
                const isCorrect = i === predict.correctIndex;
                const isChosen = i === choice;
                const state = !answered
                  ? "border-line hover:border-muted"
                  : isCorrect
                    ? "border-green bg-green/15 text-ink"
                    : isChosen
                      ? "border-red bg-red/15 text-ink"
                      : "border-line opacity-50";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={answered}
                    aria-pressed={isChosen}
                    onClick={() => setChoice(i)}
                    className={`flex min-h-12 items-center justify-between rounded-xl border px-4 text-left transition-colors ${state}`}
                  >
                    <span>{option}</span>
                    {answered && isCorrect && <span aria-label="correct">✓</span>}
                    {answered && isChosen && !isCorrect && <span aria-label="your guess">✗</span>}
                  </button>
                );
              })}
            </div>
            {answered ? (
              <>
                <p role="status" className={`animate-fade-in ${gotItRight ? "text-green" : "text-ink"}`}>
                  {gotItRight ? predict.ifRight : predict.ifWrong}
                </p>
                <button type="button" autoFocus onClick={() => startBeat(0)} className={primaryBtn}>
                  Show me
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => startBeat(0)}
                className="min-h-11 self-start px-1 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Skip
              </button>
            )}
          </>
        )}

        {phase === "beats" && (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Step {beat + 1} of {beats.length}
              </p>
              <div className="flex gap-1.5" aria-hidden>
                {beats.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-all ${
                      i === beat ? "w-5 bg-yellow" : i < beat ? "w-2 bg-ink/70" : "w-2 bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
            <p
              key={`${beat}-${run}`}
              aria-live="polite"
              className="min-h-[4.5em] animate-fade-in font-display text-xl leading-snug sm:text-2xl"
            >
              {beats[beat].caption}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={back} disabled={beat === 0} className={secondaryBtn}>
                Back
              </button>
              <button type="button" onClick={() => startBeat(beat)} className={secondaryBtn}>
                Replay
              </button>
              <button type="button" onClick={next} className={`${primaryBtn} flex-1`}>
                {beat < lastBeat ? "Next" : "Your turn"}
              </button>
            </div>
            <p className="hidden text-xs text-muted sm:block">
              <kbd className="font-mono">Enter</kbd> next · <kbd className="font-mono">←</kbd> back
            </p>
          </>
        )}

        {phase === "free" && (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-yellow">Your turn</p>
              <h2 className="font-display text-xl">Play with it</h2>
            </div>
            <ParamControls metas={unlocked} values={params} onChange={setParam} />
            <button type="button" onClick={() => startBeat(0)} className={secondaryBtn}>
              Replay explanation
            </button>
          </>
        )}
      </div>

      {/* Block readout */}
      {Panel && phase !== "predict" && (
        <aside aria-label="Numbers" className="rounded-2xl border border-line bg-panel p-4">
          <Panel {...view} />
        </aside>
      )}
    </div>
  );
}
