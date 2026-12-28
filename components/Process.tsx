"use client";

import { useRef } from "react";
import { gsap, TALL, useGSAP } from "@/lib/gsap";
import { LEAF, RINGS } from "@/lib/mark";
import { DrawnMark } from "./Mark";
import { SplitHeading } from "./SplitHeading";
import styles from "./Process.module.css";

const STEPS = [
  {
    name: "Root",
    text: "We sit with the people who will use it and write down how the work really happens. You get the plan in plain words.",
  },
  {
    name: "Ring",
    text: "We build in short rings. Each one ends with something you can open, click and argue with.",
  },
  {
    name: "Reach",
    text: "It goes live, your team learns it, and it keeps growing as you do. The next ring starts from what you’ve learned.",
  },
];

export function Process() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
        stage.current!.dataset.pinned = "true";
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, pin: stage.current, start: "top top", end: "+=260%", scrub: 0.5 },
        });
        const enter = (el: HTMLElement, at: number) => tl.from(el.children, { yPercent: 105, duration: 0.35, ease: "power2.out", stagger: 0.06 }, at);
        const exit = (el: HTMLElement, at: number) =>
          tl.to(el, { autoAlpha: 0, y: -40, duration: 0.25, ease: "power1.in" }, at);

        // One logo, grown in three steps.
        gsap.from('[data-ring="inner"]', {
          drawSVG: "0% 0%",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 45%", end: "top top-=12%", scrub: 0.5 },
        });
        exit(steps[0], 0.85);
        tl.from('[data-ring="outer"]', { drawSVG: "0% 0%", duration: 1 }, 0.9);
        tl.set(steps[1], { autoAlpha: 1 }, 1.08);
        enter(steps[1], 1.08);
        exit(steps[1], 2.15);
        tl.from("[data-leaf]", { scaleX: 0, svgOrigin: "5 0", duration: 0.75, ease: "power2.out" }, 2.2);
        tl.set(steps[2], { autoAlpha: 1 }, 2.38);
        enter(steps[2], 2.38);
        tl.to({}, { duration: 0.5 });
        gsap.set([steps[1], steps[2]], { autoAlpha: 0 });
        return () => {
          delete stage.current?.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" tabIndex={-1} className={styles.process}>
      <div ref={stage} className={styles.stage}>
        <div className={`wrap ${styles.grid}`}>
          <SplitHeading className={styles.heading}>Every project grows the same way</SplitHeading>
          <svg viewBox="-86 -86 172 172" aria-hidden="true" className={styles.mark}>
            <g fill="var(--canopy)" opacity="0.1">
              <path d={RINGS} />
              <path d={LEAF} />
            </g>
            <DrawnMark rings="var(--canopy)" leaf="var(--canopy)" />
          </svg>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.name} data-step>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
