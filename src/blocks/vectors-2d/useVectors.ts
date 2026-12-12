import { boolParam, numParam, type ParamValues } from "../types";
import type { Vectors2dProps } from "./schema";
import { add, tailOfB, type V } from "./vectors";

/** Current vectors from the player's params (fractional mid-tween). */
export function currentVectors(props: Vectors2dProps, params: ParamValues) {
  const a: V = [numParam(params, "ax", props.a[0]), numParam(params, "ay", props.a[1])];
  const b: V = [numParam(params, "bx", props.b[0]), numParam(params, "by", props.b[1])];
  const t = Math.min(Math.max(numParam(params, "t", props.show.tipToTail ? 1 : 0), 0), 1);
  const tail = tailOfB(a, t);
  return {
    a,
    b,
    t,
    tail,
    bTip: add(tail, b),
    sum: add(a, b),
    showSum: boolParam(params, "showSum", props.show.sum ?? false),
  };
}
