import { useId } from "react";
import { halfRing, LEAF, LEAF_SMALL, RINGS, RINGS_SMALL, TECHNOLOGIES, WORD, WORD_WIDTH } from "@/lib/mark";

/** Mark plus wordmark. `full` adds "Technologies". */
export function Logo({
  full = false,
  rings = "var(--acorn)",
  leaf = "var(--catkin)",
  word = "currentColor",
  className,
}: {
  full?: boolean;
  rings?: string;
  leaf?: string;
  word?: string;
  className?: string;
}) {
  const scale = full ? 0.7 : 0.92;
  const width = 120 + WORD_WIDTH * scale + 84;
  return (
    <svg
      viewBox={`-84 -84 ${width.toFixed(1)} 168`}
      role="img"
      aria-label={full ? "OaKDuO Technologies" : "OaKDuO"}
      className={className}
    >
      <path d={RINGS} fill={rings} />
      <path d={LEAF} fill={leaf} />
      <g transform={`translate(120 ${full ? 6 : 46}) scale(${scale})`} fill={word}>
        <path d={WORD} />
        {full && <path d={TECHNOLOGIES} transform="translate(0 78)" />}
      </g>
    </svg>
  );
}

export function SmallMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-84 -84 168 168" aria-hidden="true" className={className}>
      <path d={RINGS_SMALL} fill="var(--acorn)" />
      <path d={LEAF_SMALL} fill="var(--catkin)" />
    </svg>
  );
}

/**
 * The mark in parts that can be drawn: [data-ring="inner|outer"] are strokes in a
 * mask, so the finished rings keep their exact shape; [data-leaf] unfolds from the spine.
 */
export function DrawnMark({ rings, leaf }: { rings: string; leaf: string }) {
  const id = useId();
  return (
    <>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="-90" y="-90" width="90" height="180">
          <path data-ring="inner" pathLength={1} d={halfRing(44, 0)} fill="none" stroke="#fff" strokeWidth="26" />
          <path data-ring="outer" pathLength={1} d={halfRing(74, 0)} fill="none" stroke="#fff" strokeWidth="26" />
        </mask>
      </defs>
      <path d={RINGS} fill={rings} mask={`url(#${id})`} />
      <path data-leaf d={LEAF} fill={leaf} />
    </>
  );
}
