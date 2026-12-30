"use client";

import { useRef } from "react";
import { closeGrain, linesOf, openGrain, placeGrain } from "@/lib/grain";
import { gsap, POINTER, TOUCH, useGSAP } from "@/lib/gsap";
import type { Shape } from "@/lib/rings";
import { services } from "@/lib/services";
import { IconHalf } from "./IconHalf";
import styles from "./Pointer.module.css";

const SHAPES: Shape[] = ["mark", ...services.map((s) => s.shape)];
const shapeOf = (link: Element | null) =>
  services.find((s) => link?.getAttribute("href")?.endsWith(`/services/${s.slug}`))?.shape ?? "mark";

/** Where the two halves belong for whatever is under the pointer. */
type Aim = { left: number; right: number; y: number; scale: number; shape: Shape; held: boolean };

function aim(under: Element | null, x: number, y: number): Aim {
  const free = { left: x + 21, right: x + 23, y: y + 25, shape: "mark" as Shape, held: false };
  // Buttons are two halves already, headings show rings of their own, and nobody wants company while typing or playing.
  if (!under || under.closest("[data-button], [data-grain], [data-cut-word], input, textarea, [data-alone]")) return { ...free, scale: 0 };
  const link = under.closest("a, button");
  if (!link || link.closest("[data-pointer='plain']")) return { ...free, scale: 0.5 };
  const shape = shapeOf(link);
  const r = link.getBoundingClientRect();
  if (r.height > 72 || r.width > 420) return { ...free, left: x + 54, right: x + 58, y: y + 50, scale: 1.2, shape };
  const small = link.closest("[data-pointer='small']");
  return {
    left: r.left - (small ? 2 : 5),
    right: r.right + (small ? 2 : 5),
    y: r.top + r.height / 2,
    scale: small ? 0.4 : shape === "mark" ? 0.5 : 0.62,
    shape,
    held: true,
  };
}

/** Buttons fill from where they were entered; each half needs that point in its own terms. */
function enter(button: HTMLElement, x: number, y: number) {
  for (const half of button.children as HTMLCollectionOf<HTMLElement>) {
    const r = half.getBoundingClientRect();
    half.style.setProperty("--bx", `${x - r.left}px`);
    half.style.setProperty("--by", `${y - r.top}px`);
  }
}

/**
 * The pointer as a knot in the wood. Three things follow from it, the last two for a finger too:
 * - the logo's two halves travel beside it, and part to hold whatever link it is over;
 * - big headings ([data-grain]) show their grain around it: lines to its left, solid rings to its right;
 * - buttons fill with rings from the point where it came in.
 */
export function Pointer() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(POINTER, () => {
        const box = root.current!;
        const halves = [...box.children] as HTMLElement[];
        const follow = halves.map((el, i) => {
          gsap.set(el, { scale: 0 });
          // One half is a touch slower, so speed opens the gap.
          const duration = i ? 0.62 : 0.42;
          return {
            x: gsap.quickTo(el, "x", { duration, ease: "power3" }),
            y: gsap.quickTo(el, "y", { duration, ease: "power3" }),
            // quickTo moves one number at a time, and scale is two.
            wide: gsap.quickTo(el, "scaleX", { duration: 0.5, ease: "power3" }),
            tall: gsap.quickTo(el, "scaleY", { duration: 0.5, ease: "power3" }),
          };
        });
        let x = 0;
        let y = 0;
        let known = false;
        let shape: Shape | null = null;
        const settle = (under: Element | null) => {
          const to = aim(under, x, y);
          const first = !known;
          known = true;
          follow.forEach((f, i) => {
            const tx = i ? to.right : to.left;
            if (first) {
              f.x(tx, tx);
              f.y(to.y, to.y);
            } else {
              f.x(tx);
              f.y(to.y);
            }
            f.wide(to.scale);
            f.tall(to.scale);
          });
          if (to.shape !== shape) {
            shape = to.shape;
            box.dataset.shape = shape;
          }
        };

        // Headings: rings in the letters, around the pointer.
        let heading: HTMLElement | null = null;
        const grain = (under: Element | null) => {
          const next = under?.closest<HTMLElement>("[data-grain]") ?? null;
          if (next !== heading) {
            if (heading) closeGrain(heading);
            heading = next;
            if (next) openGrain(next);
          }
          if (heading) placeGrain(heading, x, y);
        };

        const mark = (e: PointerEvent) => {
          const button = (e.target as Element).closest?.<HTMLElement>("[data-button]");
          if (!button || button.contains(e.relatedTarget as Node | null)) return;
          enter(button, e.clientX, e.clientY);
        };

        const move = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          x = e.clientX;
          y = e.clientY;
          settle(e.target as Element);
          grain(e.target as Element);
        };
        // The page moves under a still pointer too.
        let due = false;
        const scroll = () => {
          if (!known || due) return;
          due = true;
          requestAnimationFrame(() => {
            due = false;
            const under = document.elementFromPoint(x, y);
            settle(under);
            grain(under);
          });
        };
        const away = () => {
          follow.forEach((f) => {
            f.wide(0);
            f.tall(0);
          });
          grain(null);
          known = false;
        };
        const press = () => gsap.fromTo(box, { "--squeeze": 0.72 }, { "--squeeze": 1, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: true });
        // Whatever was pressed may be gone in a moment: let go of it.
        const letGo = () => known && settle(null);
        document.addEventListener("click", letGo);
        document.addEventListener("pointermove", move, { passive: true });
        document.addEventListener("pointerover", mark, { passive: true });
        document.addEventListener("pointerout", mark, { passive: true });
        document.addEventListener("pointerdown", press, { passive: true });
        document.documentElement.addEventListener("pointerleave", away);
        window.addEventListener("scroll", scroll, { passive: true });
        return () => {
          document.removeEventListener("click", letGo);
          document.removeEventListener("pointermove", move);
          document.removeEventListener("pointerover", mark);
          document.removeEventListener("pointerout", mark);
          document.removeEventListener("pointerdown", press);
          document.documentElement.removeEventListener("pointerleave", away);
          window.removeEventListener("scroll", scroll);
          if (heading) linesOf(heading).forEach((line) => delete line.dataset.grainOn);
        };
      });

      mm.add(TOUCH, () => {
        let heading: HTMLElement | null = null;
        const down = (e: TouchEvent) => {
          const { clientX: x, clientY: y } = e.touches[0];
          const under = e.target as Element;
          const button = under.closest<HTMLElement>("[data-button]");
          if (button) {
            enter(button, x, y);
            button.dataset.pressed = "";
            gsap.delayedCall(0.9, () => delete button.dataset.pressed);
          }
          if (heading) closeGrain(heading);
          heading = under.closest<HTMLElement>("[data-grain]");
          if (!heading) return;
          openGrain(heading);
          placeGrain(heading, x, y);
        };
        const drag = (e: TouchEvent) => heading && placeGrain(heading, e.touches[0].clientX, e.touches[0].clientY);
        const up = () => {
          if (heading) closeGrain(heading);
          heading = null;
        };
        document.addEventListener("touchstart", down, { passive: true });
        document.addEventListener("touchmove", drag, { passive: true });
        document.addEventListener("touchend", up);
        document.addEventListener("touchcancel", up);
        return () => {
          document.removeEventListener("touchstart", down);
          document.removeEventListener("touchmove", drag);
          document.removeEventListener("touchend", up);
          document.removeEventListener("touchcancel", up);
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.pointer} data-shape="mark" aria-hidden="true">
      {(["left", "right"] as const).map((side) => (
        <span key={side} className={styles[side]}>
          <svg viewBox={side === "left" ? "-32 -32 32 64" : "0 -32 32 64"}>
            <path d={side === "left" ? "M0-32a32 32 0 0 0 0 64z" : "M0-32a32 32 0 0 1 0 64z"} fill="var(--canopy)" />
            {SHAPES.map((shape) => (
              <g key={shape} data-for={shape}>
                <IconHalf shape={shape} side={side} />
              </g>
            ))}
          </svg>
        </span>
      ))}
    </div>
  );
}
