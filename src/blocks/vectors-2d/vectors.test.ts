import { expect, test } from "vitest";
import { add, fmt2, formatVec, magnitude, snapComponent, tailOfB, viewBounds } from "./vectors";

test("adding is adding the parts", () => {
  expect(add([3, 1], [1, 2])).toEqual([4, 3]);
  expect(add([-2, 5], [4, -1])).toEqual([2, 4]);
});

test("length of a + b", () => {
  expect(magnitude([4, 3])).toBe(5);
  expect(fmt2(magnitude([1, 1]))).toBe("1.41");
});

test("b's tail slides from the origin to a's tip", () => {
  expect(tailOfB([3, 1], 0)).toEqual([0, 0]);
  expect(tailOfB([3, 1], 0.5)).toEqual([1.5, 0.5]);
  expect(tailOfB([3, 1], 1)).toEqual([3, 1]);
});

test("snapping keeps whole numbers inside -5..5", () => {
  expect(snapComponent(2.4)).toBe(2);
  expect(snapComponent(-7)).toBe(-5);
  expect(snapComponent(9.6)).toBe(5);
});

test("formatVec", () => {
  expect(formatVec([3, 1])).toBe("(3, 1)");
  expect(formatVec([-2, 0.0000001])).toBe("(−2, 0)");
  expect(formatVec([1.25, 3])).toBe("(1.3, 3)");
});

test("view grows to fit the points, never shrinks below the grid", () => {
  expect(viewBounds({ x: [-1, 5], y: [-1, 4] }, [[4, 3]])).toEqual({ x: [-1, 5], y: [-1, 4] });
  expect(viewBounds({ x: [-1, 5], y: [-1, 4] }, [[8, -3]])).toEqual({ x: [-1, 9], y: [-4, 4] });
});
