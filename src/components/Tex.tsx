"use client";

import katex from "katex";
import { useMemo } from "react";
import { safeParse } from "@/lib/math/safe";

/** KaTeX for a math.js expression (parsed only through safe.ts). Falls back to plain text. */
export function ExpressionTex({ expression, className }: { expression: string; className?: string }) {
  const html = useMemo(() => {
    try {
      const tex = safeParse(expression).toTex({ parenthesis: "keep", implicit: "hide" });
      return katex.renderToString(tex, { throwOnError: false, output: "html" });
    } catch {
      return null;
    }
  }, [expression]);

  if (!html) return <span className={`font-mono ${className ?? ""}`}>{expression}</span>;
  // KaTeX output is escaped markup (trust: false by default).
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
