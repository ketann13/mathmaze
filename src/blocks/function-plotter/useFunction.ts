"use client";

import { useMemo } from "react";
import { makeRealFunction, type RealFn } from "@/lib/math/fn";
import { strParam, type ParamValues } from "../types";
import type { FunctionPlotterProps } from "./schema";

const NAN_FN: RealFn = () => NaN;

/** The live f(x): the user's expression in free play (always valid), else the scene's. */
export function useFunction(props: FunctionPlotterProps, params: ParamValues) {
  const text = strParam(params, "fn", props.fn);
  return useMemo(() => {
    const r = makeRealFunction(text, { variable: "x", constants: props.constants });
    return { text, f: r.ok ? r.f : NAN_FN };
  }, [text, props.constants]);
}
