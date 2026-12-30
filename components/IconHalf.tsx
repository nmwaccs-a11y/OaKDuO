import { LEAF, RINGS } from "@/lib/mark";
import type { Shape } from "@/lib/rings";

const PAD =
  "M28 26h40a22 22 0 0 1 21.6 26l-2.6 14a11.5 11.5 0 0 1-20.4 5L60 64H36l-6.6 7A11.5 11.5 0 0 1 9 66L6.4 52A22 22 0 0 1 28 26z";
const BULB = "M48 8a30 30 0 0 1 18 54c-3 2.5-4 5-4 9H34c0-4-1-6.5-4-9A30 30 0 0 1 48 8z";

/** The service icons from the brand kit, in halves: [outline paths, solid paths, lines cut out of the solid]. 96-unit grid. */
const ICONS: Record<Exclude<Shape, "mark">, [string, string, string]> = {
  software: ["M34 24 12 48l22 24", "M58 20h10l24 28-24 28H58l18-28z", ""],
  erp: [
    "M48 8.5 12 26.5 48 44.5M12 46l36 18M12 65l36 18",
    "M48 11 86 25.5 48 44.5zM48 55.5 86 36.5V48L48 67zM48 76.5 86 57.5V69L48 88z",
    "",
  ],
  websites: ["M48 16H20A12 12 0 0 0 8 28v40a12 12 0 0 0 12 12h28M8 36h40", "M48 16h28a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H48z", "M56 36h32M58 52h18M58 65h11"],
  mobile: ["M48 6H34a12 12 0 0 0-12 12v60a12 12 0 0 0 12 12h14M37 75h11", "M48 6h14a12 12 0 0 1 12 12v60a12 12 0 0 1-12 12H48z", "M56 22h9M56 35h9M56 48h5"],
  games: [`${PAD}M27 38v16M19 46h16`, PAD, "M66 52h.01M75 41h.01"],
  solve: [`${BULB}M38 84h20`, `${BULB}M48 81h10v6H48z`, "M58 26a14 14 0 0 1 6 10"],
};

/** One half of the mark or of a service icon, drawn either side of x = 0 and about 64 units tall. */
export function IconHalf({ shape, side }: { shape: Shape; side: "left" | "right" }) {
  if (shape === "mark")
    return <path d={side === "left" ? RINGS : LEAF} transform="scale(.25)" fill={side === "left" ? "var(--acorn)" : "var(--catkin)"} />;
  const [outline, solid, cuts] = ICONS[shape];
  return (
    <g transform="scale(.42) translate(-48 -48)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {side === "left" ? (
        <path d={outline} stroke="var(--acorn)" />
      ) : (
        <>
          <path d={solid} fill="var(--catkin)" stroke="var(--catkin)" strokeWidth="4" />
          {cuts && <path d={cuts} stroke="var(--canopy)" />}
        </>
      )}
    </g>
  );
}
