"use client";

import { Coordinates, Mafs, Plot, useStopwatch } from "mafs";
import { useEffect } from "react";
import { colors } from "@/config";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

/** Seconds into the loop shown as a still frame when motion is reduced. */
const STILL_TIME = 1.2;

/**
 * Decorative, non-interactive graph behind the home search box.
 * Hidden from assistive tech; frozen under prefers-reduced-motion.
 */
export function HeroGraph() {
  const reducedMotion = usePrefersReducedMotion();
  const { time, start, stop } = useStopwatch();

  useEffect(() => {
    if (reducedMotion) return;
    start();
    return () => stop();
  }, [reducedMotion, start, stop]);

  const t = reducedMotion ? STILL_TIME : time;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[560px] select-none opacity-55 sm:h-[640px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black_30%,transparent_80%)]"
    >
      <Mafs
        height={640}
        pan={false}
        zoom={false}
        viewBox={{ x: [-8, 8], y: [-4, 4], padding: 0 }}
        preserveAspectRatio={false}
      >
        <Coordinates.Cartesian
          xAxis={{ labels: false, lines: 1 }}
          yAxis={{ labels: false, lines: 1 }}
          subdivisions={false}
        />
        {/* A travelling sine wave */}
        <Plot.OfX y={(x) => 1.6 * Math.sin(x * 0.9 - t * 1.2)} color={colors.blue} weight={2.5} />
        {/* A parabola that breathes */}
        <Plot.OfX
          y={(x) => 0.12 * (1 + 0.35 * Math.sin(t * 0.8)) * x * x - 3}
          color={colors.yellow}
          weight={2.5}
        />
        {/* An exponential sliding sideways */}
        <Plot.OfX
          y={(x) => Math.exp(0.55 * (x - 2.5 * Math.sin(t * 0.5))) - 3.5}
          color={colors.green}
          weight={2.5}
        />
        {/* A slow damped wave */}
        <Plot.OfX
          y={(x) => 2.6 * Math.cos(x * 0.45 + t * 0.6) * Math.exp(-Math.abs(x) * 0.12)}
          color={colors.purple}
          weight={2}
          opacity={0.7}
        />
      </Mafs>
    </div>
  );
}
