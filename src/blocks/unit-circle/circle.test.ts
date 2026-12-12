import { describe, expect, test } from "vitest";
import {
  WAVE_WIDTH,
  WAVE_X0,
  fmt,
  formatRad,
  pointAt,
  readout,
  snapToCircle,
  unwrapAngle,
  wavePoints,
  waveTicks,
  waveWindowStart,
} from "./circle";

test("points on the circle", () => {
  const [x, y] = pointAt(30);
  expect(x).toBeCloseTo(Math.sqrt(3) / 2);
  expect(y).toBeCloseTo(0.5);
  expect(pointAt(90)[1]).toBeCloseTo(1);
  expect(pointAt(270)[1]).toBeCloseTo(-1);
});

test("fmt uses a real minus and never shows −0", () => {
  expect(fmt(Math.sin(Math.PI))).toBe("0.00");
  expect(fmt(-1e-17, 3)).toBe("0.000");
  expect(fmt(-0.5)).toBe("−0.50");
  expect(fmt(0.8660254, 3)).toBe("0.866");
});

describe("formatRad", () => {
  test.each([
    [0, "0"],
    [30, "π/6"],
    [45, "π/4"],
    [60, "π/3"],
    [90, "π/2"],
    [135, "3π/4"],
    [180, "π"],
    [270, "3π/2"],
    [360, "2π"],
    [390, "13π/6"],
    [720, "4π"],
  ])("%i° = %s", (deg, text) => {
    expect(formatRad(deg)).toBe(text);
  });

  test("not a clean multiple → decimals", () => {
    expect(formatRad(1)).toBe("0.02");
    expect(formatRad(100)).toBe("1.75");
  });
});

describe("unwrapAngle", () => {
  test("stays on the current turn", () => {
    expect(unwrapAngle(pointAt(30), 20)).toBe(30);
    expect(unwrapAngle(pointAt(30), 380)).toBe(390);
  });

  test("crossing 0°/360° keeps going instead of jumping back", () => {
    // Dragging just past the start line from 358° → 362°, not 2°.
    expect(unwrapAngle(pointAt(2), 358)).toBe(362);
    // And backwards from 361° → 359°.
    expect(unwrapAngle(pointAt(-1), 361)).toBe(359);
  });

  test("clamps to 0..720 and snaps to whole degrees", () => {
    expect(unwrapAngle(pointAt(-10), 2)).toBe(0);
    expect(unwrapAngle(pointAt(10), 715)).toBe(720);
    expect(unwrapAngle(pointAt(30.4), 30)).toBe(30);
  });

  test("snapToCircle puts a stray point back on the circle", () => {
    const [x, y] = snapToCircle([2, 2], 40);
    expect(Math.hypot(x, y)).toBeCloseTo(1);
    expect(unwrapAngle([x, y], 40)).toBe(45);
  });
});

describe("wave", () => {
  test("one turn traced from the start", () => {
    const pts = wavePoints(360);
    expect(pts[0][0]).toBeCloseTo(WAVE_X0);
    expect(pts.at(-1)![0]).toBeCloseTo(WAVE_X0 + WAVE_WIDTH);
    expect(Math.max(...pts.map((p) => p[1]))).toBeCloseTo(1);
    expect(Math.min(...pts.map((p) => p[1]))).toBeCloseTo(-1);
  });

  test("the tip's height is sin theta", () => {
    expect(wavePoints(30).at(-1)![1]).toBeCloseTo(0.5);
  });

  test("past one turn the window scrolls, so the tip stays at the right end", () => {
    expect(waveWindowStart(200)).toBe(0);
    expect(waveWindowStart(500)).toBe(140);
    expect(wavePoints(500).at(-1)![0]).toBeCloseTo(WAVE_X0 + WAVE_WIDTH);
  });

  test("ticks at multiples of 90° inside the window", () => {
    expect(waveTicks(100)).toEqual([90, 180, 270, 360]);
    expect(waveTicks(500)).toEqual([180, 270, 360, 450]);
  });
});

test("readouts", () => {
  expect(readout("sin", 30, "deg")).toBe("sin 30° = 0.50");
  expect(readout("sin", 90, "deg")).toBe("sin 90° = 1.00");
  expect(readout("sin", 180, "deg")).toBe("sin 180° = 0.00");
  expect(readout("sin", 270, "deg")).toBe("sin 270° = −1.00");
  expect(readout("cos", 30, "deg")).toBe("cos 30° = 0.87");
  expect(readout("sin", 29.6, "deg")).toBe("sin 30° = 0.50");
  expect(readout("sin", 30, "rad")).toBe("sin(π/6) = 0.50");
});
