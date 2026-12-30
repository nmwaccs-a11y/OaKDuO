"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import styles from "./RingEdge.module.css";

/** Where the rings meet the ground: the same line the pictures use for their seam. */
const SEAM = 70;
/** Each ring as a share of the outermost, uneven on purpose. */
const RINGS = [1, 0.87, 0.76, 0.62, 0.5, 0.35, 0.2];
const BANDS = {
  sapwood: ["canopy", "sapwood", "catkin", "canopy", "sapwood", "acorn", "canopy"],
  acorn: ["canopy", "acorn", "sapwood", "canopy", "catkin", "acorn", "canopy"],
} as const;

const quarter = (k: number, side: -1 | 1) => {
  const at = SEAM + side * 0.12;
  const wide = (side < 0 ? 72 : 33) * k;
  return { arc: `M${at} ${100 - 98 * k}A${wide} ${98 * k} 0 0 ${side < 0 ? 0 : 1} ${at + side * wide} 100`, at };
};

/**
 * The next section arrives as a slice of trunk: it swells over the edge of the one before, then settles flat.
 * Goes first inside a section with `position: relative`, in the colour of that section.
 */
export function RingEdge({ ground }: { ground: keyof typeof BANDS }) {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const rings = gsap.utils.toArray<SVGGElement>("g");
        gsap.set(rings, { scaleY: 0, svgOrigin: `${SEAM} 100` });
        gsap.set(root.current, { visibility: "visible" });
        gsap
          .timeline({
            defaults: { ease: "sine.inOut" },
            scrollTrigger: { trigger: root.current!.parentElement, start: "top bottom", end: "top 8%", scrub: 0.5 },
          })
          // Outermost first on the way up, and last to lie down.
          .to(rings, { scaleY: 1, duration: 0.5, stagger: 0.035 }, 0)
          .to(rings, { scaleY: 0, duration: 0.42, stagger: { each: 0.03, from: "end" } }, 0.62);
      });
    },
    { scope: root },
  );
  return (
    <svg ref={root} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className={styles.edge}>
      {RINGS.map((k, i) => {
        const left = quarter(k, -1);
        const right = quarter(k, 1);
        return (
          <g key={k}>
            <path d={`${left.arc}H${left.at}z`} fill={`var(--${ground})`} />
            <path d={left.arc} fill="none" stroke="var(--canopy)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <path d={`${right.arc}H${right.at}z`} fill={`var(--${BANDS[ground][i]})`} />
          </g>
        );
      })}
    </svg>
  );
}
