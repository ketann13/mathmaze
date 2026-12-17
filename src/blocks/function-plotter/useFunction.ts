"use client";

import { useMemo } from "react";
import { makeRealFunction, type RealFn } from "@/lib/math/fn";
import { numParam, strParam, type ParamValues } from "../types";
import { constantsAt, type FunctionPlotterProps } from "./schema";

const NAN_FN: RealFn = () => NaN;

/** The live f(x): the user's expression in free play (always valid), else the scene's. */
export function useFunction(props: FunctionPlotterProps, params: ParamValues) {
  const text = strParam(params, "fn", props.fn);
  // The slider's value is a plain number, so it can be a memo key.
  const value = props.slider ? numParam(params, props.slider.name, props.slider.default) : 0;
  return useMemo(() => {
    const at = props.slider ? { [props.slider.name]: value } : {};
    const r = makeRealFunction(text, { variable: "x", constants: constantsAt(props, at) });
    const start = props.slider ? makeRealFunction(text, { variable: "x", constants: constantsAt(props, {}) }) : null;
    /** `start`: the curve with the slider where it began, to compare against. */
    return { text, f: r.ok ? r.f : NAN_FN, start: start?.ok && value !== props.slider?.default ? start.f : null };
  }, [text, props, value]);
}
