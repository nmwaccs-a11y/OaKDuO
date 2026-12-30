"use client";

import { useId, useRef } from "react";
import { gsap, POINTER, useGSAP } from "@/lib/gsap";
import styles from "./GrainRule.module.css";

/** Pairs of lines lying on top of each other until the pointer parts them: how far, and how wide. */
const PAIRS = [
  [7, 44],
  [15, 68],
  [24, 96],
];
const REACH = 96;

/** A dividing line that behaves like grain: it opens around the pointer the way wood grows around a knot. */
export function GrainRule({ className = "" }: { className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(POINTER, () => {
      const el = root.current!;
      const ink = el.querySelector("linearGradient")!;
      const paths = [...el.querySelectorAll("path")];
      const eye = { x: 0, y: 0, open: 0 };
      const goal = { x: 0, y: 0, open: 0 };
      let width = 0;
      let on = false;
      const draw = () => {
        paths.forEach((path, i) => {
          const [high, wide] = PAIRS[i >> 1];
          const side = i % 2 ? 1 : -1;
          const from = Math.max(0, eye.x - wide * 3);
          const to = Math.min(width, eye.x + wide * 3);
          let d = "M0 0";
          if (eye.open > 0.004 && to > from)
            for (let n = 0; n <= 36; n++) {
              const x = from + ((to - from) * n) / 36;
              const bell = Math.exp(-(((x - eye.x) / wide) ** 2)) * eye.open;
              d += `L${x.toFixed(1)} ${(bell * (side * high + eye.y * 0.45)).toFixed(2)}`;
            }
          path.setAttribute("d", `${d}L${width} 0`);
        });
        // Full ink where it opens, a quiet divider everywhere else.
        ink.setAttribute("x1", String(eye.x - 260));
        ink.setAttribute("x2", String(eye.x + 260));
        ink.style.setProperty("--open", eye.open.toFixed(3));
      };
      const tick = (_: number, delta: number) => {
        const k = 1 - Math.exp(-delta / 110);
        eye.x += (goal.x - eye.x) * k * 1.3;
        eye.y += (goal.y - eye.y) * k;
        eye.open += (goal.open - eye.open) * k * 0.8;
        if (goal.open === 0 && eye.open < 0.004) {
          eye.open = 0;
          on = false;
          gsap.ticker.remove(tick);
        }
        draw();
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const dy = e.clientY - r.top;
        const near = e.clientX > r.left - 40 && e.clientX < r.right + 40 ? Math.max(0, 1 - Math.abs(dy) / REACH) : 0;
        if (!near && !on) return;
        goal.open = near * near * (3 - 2 * near);
        goal.x = e.clientX - r.left;
        goal.y = gsap.utils.clamp(-40, 40, dy);
        if (!on) {
          on = true;
          eye.x = goal.x;
          eye.y = goal.y;
          gsap.ticker.add(tick);
        }
      };
      const gone = () => (goal.open = 0);
      const sized = new ResizeObserver(() => {
        width = el.offsetWidth;
        draw();
      });
      sized.observe(el);
      el.dataset.live = "true";
      document.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", gone);
      window.addEventListener("scroll", gone, { passive: true });
      return () => {
        sized.disconnect();
        gsap.ticker.remove(tick);
        delete el.dataset.live;
        document.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", gone);
        window.removeEventListener("scroll", gone);
      };
    });
  });
  return (
    <span ref={root} data-rule="" aria-hidden="true" className={`${styles.rule} ${className}`}>
      <svg>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="1">
          <stop offset="0" />
          <stop offset=".5" />
          <stop offset="1" />
        </linearGradient>
        {PAIRS.flatMap((_, i) => [<path key={`${i}a`} stroke={`url(#${id})`} />, <path key={`${i}b`} stroke={`url(#${id})`} />])}
      </svg>
    </span>
  );
}
