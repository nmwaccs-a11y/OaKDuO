"use client";

import { useRef } from "react";
import { gsap, NARROW, TALL, useGSAP } from "@/lib/gsap";
import { LOOKS } from "@/lib/looks";
import { Rings, type RingsHandle } from "./Rings";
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

/** A project as a tree sees it: close on the middle, then ring after ring, then the whole width. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const rings = useRef<RingsHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        stage.current!.dataset.pinned = "true";
        const r = rings.current!;
        r.measure();
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, pin: stage.current, start: () => `${film.current!.offsetTop} top`, end: () => (window.matchMedia(NARROW).matches ? "+=270%" : "+=340%"), scrub: 0.8 },
        });
        gsap.set(r, { zoom: 1.6, grown: 0 });
        // Root: only the middle. Ring: one at a time, each settling before the next. Reach: all the way out.
        tl.to(r, { zoom: 1.35, duration: 0.95, ease: "power1.inOut" }, 0);
        [0.1, 0.19, 0.28, 0.37].forEach((grown, i) => tl.to(r, { grown, duration: 0.2, ease: "back.out(1.6)" }, 0.98 + i * 0.22));
        tl.to(r, { zoom: 1, duration: 0.85, ease: "power1.inOut" }, 0.98);
        tl.to(r, { grown: 1.7, duration: 0.95, ease: "power2.inOut" }, 1.92);
        tl.to(r, { zoom: 0.62, duration: 0.95, ease: "power2.inOut" }, 1.92);
        const enter = (el: HTMLElement, at: number) =>
          tl.fromTo(
            el.querySelectorAll("[data-line]"),
            { yPercent: 135 },
            { yPercent: 0, duration: 0.42, ease: "power3.out", stagger: 0.05 },
            at,
          );
        const exit = (el: HTMLElement, at: number) =>
          tl.to(el.querySelectorAll("[data-line]"), { yPercent: -135, duration: 0.26, ease: "power2.in", stagger: 0.03 }, at);
        gsap.set([steps[1], steps[2]].flatMap((el) => [...el.querySelectorAll("[data-line]")]), { yPercent: 135 });
        exit(steps[0], 0.76);
        enter(steps[1], 1);
        exit(steps[1], 1.76);
        enter(steps[2], 2.02);
        tl.to({}, { duration: 0.35 });

        return () => {
          r.zoom = r.grown = 1;
          delete stage.current?.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="how"
      tabIndex={-1}
      className={styles.process}
      style={{ "--ground": LOOKS.sapwood.ground } as React.CSSProperties}
    >
      <div ref={stage} className={styles.stage}>
        <div ref={film} className={styles.film}>
          <Rings
            shape="mark"
            look="sapwood"
            words="[data-words]"
            alt="The OaKDuO mark, adding one growth ring after another"
            handle={rings}
            className={styles.rings}
          />
        </div>
        <div className={`wrap ${styles.grid}`}>
          <SplitHeading className={styles.heading}>Every project grows the same way</SplitHeading>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.name} data-step>
                <div data-words className={styles.words}>
                  <h3>
                    <span data-line data-grain="">{s.name}</span>
                  </h3>
                  <p>
                    <span data-line>{s.text}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
