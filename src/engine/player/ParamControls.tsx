"use client";

import type { CSSProperties } from "react";
import type { BooleanParamMeta, NumberParamMeta, ParamMeta, ParamValues } from "@/blocks/types";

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
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm text-muted">
          {meta.label}
        </label>
        <output htmlFor={id} className="font-mono text-lg text-ink">
          {shown}
        </output>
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
      className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-1 text-left"
    >
      <span className="text-sm text-muted">{meta.label}</span>
      <span
        aria-hidden
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
          value ? "border-yellow bg-yellow" : "border-line bg-board"
        }`}
      >
        <span
          className={`absolute size-5 rounded-full transition-transform ${
            value ? "translate-x-6 bg-bg" : "translate-x-1 bg-muted"
          }`}
        />
      </span>
    </button>
  );
}

/** Sliders and toggles for the unlocked params. Generic over any block. */
export function ParamControls({
  metas,
  values,
  onChange,
}: {
  metas: ParamMeta[];
  values: ParamValues;
  onChange: (id: string, value: number | boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {metas.map((meta) =>
        meta.kind === "number" ? (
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
