/**
 * The rearrangement proof. Four copies of a right triangle (legs a, b) sit in a square of
 * side a + b, leaving a tilted c × c hole. Slide three of them, without turning, and the
 * hole becomes an a × a square and a b × b square. Same big square, same four triangles,
 * so the holes have the same area.
 */
export type P = [number, number];
export type Tri = [P, P, P];

/** Overall progress t (0..1) split in two: the far triangle slides first, then the other two. */
export function stages(t: number): [number, number] {
  const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
  return [clamp(t * 2), clamp(t * 2 - 1)];
}

export function triangles(a: number, b: number, t: number): Tri[] {
  const s = a + b;
  const [one, two] = stages(t);
  const move = (tri: Tri, dx: number, dy: number): Tri => tri.map(([x, y]) => [x + dx, y + dy]) as Tri;
  return [
    [[0, 0], [a, 0], [0, b]],
    move([[s, 0], [a, 0], [s, a]], 0, b * two),
    move([[s, s], [s, a], [b, s]], -b * one, -a * one),
    move([[0, s], [b, s], [0, b]], a * two, 0),
  ];
}

/** The c × c hole before anything moves. */
export const holeC = (a: number, b: number): P[] => [[a, 0], [a + b, a], [b, a + b], [0, b]];
/** The a × a and b × b holes after. */
export const holeA = (a: number, b: number): P[] => [[0, b], [a, b], [a, a + b], [0, a + b]];
export const holeB = (a: number, b: number): P[] => [[a, 0], [a + b, 0], [a + b, b], [a, b]];

export function polygonArea(points: P[]): number {
  let s = 0;
  points.forEach(([x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    s += x * v - u * y;
  });
  return Math.abs(s) / 2;
}
