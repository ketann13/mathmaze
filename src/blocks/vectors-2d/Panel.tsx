"use client";

import { emphasisOf } from "../shared/style";
import { textTone } from "@/config";
import type { BlockViewProps } from "../types";
import { VECTOR_COLORS as C, type Vectors2dProps } from "./schema";
import { currentVectors } from "./useVectors";
import { fmt2, formatVec, magnitude } from "./vectors";

export function Vectors2dPanel({ props, params, highlighted }: BlockViewProps<Vectors2dProps>) {
  const { a, b, sum } = currentVectors(props, params);
  const dim = (id: string) => (emphasisOf(id, highlighted) === "dim" ? "opacity-45" : "");
  const rows = [
    { id: "a", label: "a", value: formatVec(a), color: C.a },
    { id: "b", label: "b", value: formatVec(b), color: C.b },
    { id: "sum", label: "a + b", value: formatVec(sum), color: C.sum },
    { id: "sum", label: "|a + b| (length)", value: fmt2(magnitude(sum)), color: C.sum },
  ];
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-display text-2xl">Add the parts</h2>
      <p className="font-display text-base text-muted">
        ({Math.round(a[0])} + {Math.round(b[0])}, {Math.round(a[1])} + {Math.round(b[1])}) = {formatVec(sum)}
      </p>
      <dl className="flex flex-col divide-y divide-line">
        {rows.map((r) => (
          <div key={r.label} className={`flex items-baseline justify-between gap-3 py-2 transition-opacity ${dim(r.id)}`}>
            <dt className="text-sm text-muted">{r.label}</dt>
            <dd className="font-display text-lg" style={{ color: textTone(r.color) }}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
