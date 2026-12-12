"use client";

import { useState, type CSSProperties } from "react";
import type {
  BooleanParamMeta,
  ExpressionParamMeta,
  NumberParamMeta,
  ParamMeta,
  ParamValue,
  ParamValues,
} from "@/blocks/types";
import { snapToStep } from "@/blocks/shared/schema";
import { makeRealFunction } from "@/lib/math/fn";
import { MAX_EXPRESSION_LENGTH } from "@/lib/math/safe";

function decimals(step: number) {
  const s = String(step);
  return s.includes(".") ? s.length - s.indexOf(".") - 1 : 0;
}

function NumberControl({
  meta,
  value,
  onChange,
}: {
  meta: NumberParamMeta;
  value: number;
  onChange: (v: number) => void;
}) {
  const id = `param-${meta.id}`;
  const shown = value.toFixed(decimals(meta.step));
  // The typed box keeps what the student is typing; it shows the live value otherwise.
  const [draft, setDraft] = useState<string | null>(null);

  function typed(text: string) {
    setDraft(text);
    const n = Number(text.replace("−", "-"));
    if (text.trim() === "" || !Number.isFinite(n)) return;
    onChange(snapToStep(n, meta.min, meta.max, meta.step));
  }

  return (
    <div className="flex flex-col gap-0.5 border-b border-line pb-1">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-display text-lg text-muted">
          {meta.label}
        </label>
        <input
          id={`${id}-value`}
          type="number"
          inputMode="decimal"
          min={meta.min}
          max={meta.max}
          step={meta.step}
          value={draft ?? shown}
          onChange={(e) => typed(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          aria-label={`${meta.label}, type a value from ${meta.min} to ${meta.max}`}
          className="min-h-11 w-24 rounded-md border border-transparent bg-transparent px-2 text-right font-display text-2xl text-yellow tabular-nums transition-colors hover:border-[#3a3a3e] focus:border-yellow focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={Number(shown)}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${meta.label} = ${shown}`}
        style={{ "--fill": `${((value - meta.min) / (meta.max - meta.min || 1)) * 100}%` } as CSSProperties}
      />
    </div>
  );
}

function BooleanControl({
  meta,
  value,
  onChange,
}: {
  meta: BooleanParamMeta;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className="flex min-h-12 items-center justify-between gap-3 border-b border-line text-left"
    >
      <span className="font-display text-lg text-muted">{meta.label}</span>
      <span
        aria-hidden
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
          value ? "border-blue bg-blue" : "border-[#3a3a3e] bg-transparent"
        }`}
      >
        <span
          className={`absolute size-5 rounded-full transition-transform ${
            value ? "translate-x-6 bg-black" : "translate-x-1 bg-muted"
          }`}
        />
      </span>
    </button>
  );
}

/**
 * "f(x) = …" input. Validates as you type (safe math only). Only a valid expression
 * reaches the player, so the board keeps the last valid curve while you type.
 */
function ExpressionControl({
  meta,
  value,
  onChange,
}: {
  meta: ExpressionParamMeta;
  value: string;
  onChange: (v: string) => void;
}) {
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const id = `param-${meta.id}`;
  const errorId = `${id}-error`;

  function change(next: string) {
    setText(next);
    const result = makeRealFunction(next, { variable: meta.variable, constants: meta.constants });
    if (result.ok) {
      setError(null);
      onChange(next.trim());
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className={`flex min-h-12 items-center gap-2 rounded-lg border bg-black px-3 transition-colors focus-within:border-blue ${
          error ? "border-red/70" : "border-[#3a3a3e]"
        }`}
      >
        <span className="shrink-0 font-display text-xl text-blue">{meta.label}</span>
        <input
          id={id}
          type="text"
          value={text}
          onChange={(e) => change(e.target.value)}
          maxLength={MAX_EXPRESSION_LENGTH}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          inputMode="text"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="min-h-11 min-w-0 flex-1 bg-transparent font-mono text-base text-ink focus:outline-none"
        />
      </label>
      <p id={errorId} aria-live="polite" className="min-h-5 text-sm font-medium text-red">
        {error ? `${error} Showing the last good one.` : ""}
      </p>
    </div>
  );
}

/** Sliders, toggles and expression inputs for the unlocked params. Generic over any block. */
export function ParamControls({
  metas,
  values,
  onChange,
}: {
  metas: ParamMeta[];
  values: ParamValues;
  onChange: (id: string, value: ParamValue) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {metas.map((meta) =>
        meta.kind === "expression" ? (
          <ExpressionControl
            key={meta.id}
            meta={meta}
            value={typeof values[meta.id] === "string" ? (values[meta.id] as string) : meta.default}
            onChange={(v) => onChange(meta.id, v)}
          />
        ) : meta.kind === "number" ? (
          <NumberControl
            key={meta.id}
            meta={meta}
            value={typeof values[meta.id] === "number" ? (values[meta.id] as number) : meta.default}
            onChange={(v) => onChange(meta.id, v)}
          />
        ) : (
          <BooleanControl
            key={meta.id}
            meta={meta}
            value={values[meta.id] === true}
            onChange={(v) => onChange(meta.id, v)}
          />
        ),
      )}
    </div>
  );
}
