/**
 * The ONLY place user-typed expressions are evaluated (CLAUDE.md, rule 4).
 * Follows math.js "More secure eval": https://mathjs.org/docs/expressions/security.html
 * Never use eval or new Function anywhere in the app.
 */
import { all, create, type EvalFunction, type MathNode } from "mathjs";

const math = create(all);

// math.js builds functions lazily. Take working references BEFORE the overrides
// below, so our code keeps the real functions while expressions cannot reach them.
const limitedEvaluate = math.evaluate;
const limitedCompile = math.compile;
const limitedParse = math.parse;

function disabled(name: string) {
  return () => {
    throw new Error(`Function ${name} is disabled`);
  };
}

math.import(
  {
    import: disabled("import"),
    createUnit: disabled("createUnit"),
    reviver: disabled("reviver"),
    evaluate: disabled("evaluate"),
    parse: disabled("parse"),
    compile: disabled("compile"),
    simplify: disabled("simplify"),
    derivative: disabled("derivative"),
    resolve: disabled("resolve"),
    // Matrix builders: "range(1, 1e9)" or "zeros(1e5, 1e5)" fits in 200 characters
    // and would freeze the tab (or a server validating a spec). We only plot numbers.
    range: disabled("range"),
    zeros: disabled("zeros"),
    ones: disabled("ones"),
    identity: disabled("identity"),
    diag: disabled("diag"),
    resize: disabled("resize"),
    reshape: disabled("reshape"),
    concat: disabled("concat"),
    kron: disabled("kron"),
    matrixFromRows: disabled("matrixFromRows"),
    matrixFromColumns: disabled("matrixFromColumns"),
    matrixFromFunction: disabled("matrixFromFunction"),
  },
  { override: true },
);

/** Longest expression we accept. Keeps pathological input cheap. */
export const MAX_EXPRESSION_LENGTH = 200;

export type Scope = Record<string, number>;

function checkLength(expression: string) {
  if (expression.length > MAX_EXPRESSION_LENGTH) {
    throw new Error(`Expression is too long (max ${MAX_EXPRESSION_LENGTH} characters)`);
  }
}

/** Evaluate an expression once, e.g. safeEvaluate("x^2 + 3x", { x: 2 }) → 10. */
export function safeEvaluate(expression: string, scope: Scope = {}): unknown {
  checkLength(expression);
  // Copy the scope so an expression like "x = 5" cannot change the caller's object.
  return limitedEvaluate(expression, new Map(Object.entries(scope)));
}

/** Compile once, evaluate many times (plotting). */
export function safeCompile(expression: string): EvalFunction {
  checkLength(expression);
  return limitedCompile(expression);
}

/** Parse to an expression tree (for checking which variables are used, or rendering TeX). */
export function safeParse(expression: string): MathNode {
  checkLength(expression);
  return limitedParse(expression);
}
