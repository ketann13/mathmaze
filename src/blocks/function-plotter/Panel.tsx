"use client";

import { ExpressionTex } from "@/components/Tex";
import { textTone } from "@/config";
import { emphasisOf } from "../shared/style";
import { numParam, type BlockViewProps } from "../types";
import { fmt3, fmtShort, secantSlope, tangentSlope } from "./plotter";
import { PLOTTER_COLORS as C, type FunctionPlotterProps } from "./schema";
import { useFunction } from "./useFunction";

function Row({ label, value, color, dim }: { label: string; value: string; color?: string; dim?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 py-2 transition-opacity ${dim ? "opacity-45" : ""}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-lg" style={color ? { color: textTone(color) } : undefined}>
        {value}
      </dd>
    </div>
  );
}

export function FunctionPlotterPanel({ props, params, highlighted }: BlockViewProps<FunctionPlotterProps>) {
  const { text, f } = useFunction(props, params);
  const x0 = numParam(params, "x0", props.x0.default);
  const h = numParam(params, "h", props.h.default);
  const dim = (id: string | string[]) => emphasisOf(id, highlighted) === "dim";

  return (
    <div className="flex flex-col gap-2">
      <h2 className="flex flex-wrap items-baseline gap-x-2 font-display text-2xl">
        <span>f(x) =</span>
        <ExpressionTex expression={text} className="text-base text-ink" />
      </h2>
      <dl className="flex flex-col divide-y divide-line">
        {props.slider && (
          <Row label={props.slider.name} value={fmtShort(numParam(params, props.slider.name, props.slider.default))} color={C.curve} />
        )}
        <Row label="x₀" value={fmt3(x0)} dim={dim("point")} />
        <Row label="f(x₀)" value={fmt3(f(x0))} dim={dim("point")} />
        {props.features.secant && (
          <>
            <Row label="f(x₀ + h)" value={fmt3(f(x0 + h))} dim={dim(["secant", "slopeLabel"])} />
            <Row
              label="secant slope"
              value={fmt3(secantSlope(f, x0, h))}
              color={C.secant}
              dim={dim(["secant", "slopeLabel"])}
            />
          </>
        )}
        {props.features.tangent && (
          <Row label="tangent slope" value={fmt3(tangentSlope(f, x0))} color={C.tangent} dim={dim("tangent")} />
        )}
      </dl>
    </div>
  );
}
