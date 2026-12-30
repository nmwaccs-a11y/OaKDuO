"use client";

import { useRef } from "react";
import { gsap, NARROW, SplitText, TALL, useGSAP } from "@/lib/gsap";
import { inkOn, LOOKS, type LookName } from "@/lib/looks";
import type { Shape } from "@/lib/rings";
import { Rings, type RingsHandle } from "./Rings";
import styles from "./Opening.module.css";

/**
 * A page's first two scenes. Rings grow out of a shape; on scroll the shape itself keeps growing until
 * its colour is the whole screen, and the second scene is written on it, darkening word by word.
 */
export function Opening({
  shape,
  look,
  alt,
  under,
  children,
}: {
  shape: Shape;
  look: LookName;
  alt: string;
  under: React.ReactNode;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rings = useRef<RingsHandle>(null);
  const { ground, core } = LOOKS[look];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        stage.current!.dataset.pinned = "true";
        const words = SplitText.create("[data-fill]", { type: "words", tag: "span", aria: "none" }).words;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, pin: stage.current, start: "top top", end: () => (window.matchMedia(NARROW).matches ? "+=190%" : "+=240%"), scrub: 0.7 },
          })
          .to("[data-copy]", { yPercent: -14, autoAlpha: 0, duration: 0.34, ease: "power1.in" }, 0.02)
          .fromTo(rings.current, { flood: 0 }, { flood: 1, duration: 1.05, ease: "power2.in" }, 0.06)
          .fromTo("[data-under]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.98)
          .fromTo("[data-under]", { y: 90 }, { y: 0, duration: 0.7, ease: "power2.out" }, 0.98)
          .fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: { amount: 1.2 }, duration: 0.18 }, 1.1)
          .to({}, { duration: 0.3 });
        return () => {
          delete stage.current?.dataset.pinned;
          if (rings.current) rings.current.flood = 0;
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className={styles.opening}
      style={{ "--ground": ground, "--ink": inkOn(ground), "--core": core, "--core-ink": inkOn(core) } as React.CSSProperties}
    >
      <div ref={stage} className={styles.stage}>
        <div className={styles.over}>
          <Rings shape={shape} look={look} alt={alt} words="[data-words]" handle={rings} />
          <div className={`wrap ${styles.content}`}>
            <div className={styles.copy} data-copy>
              {children}
            </div>
          </div>
        </div>
        <div className={styles.under}>
          <div className="wrap" data-under>
            {under}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Lines that rise out of a mask on arrival. Plain CSS, so it runs before any script. */
export function RisingLines({ lines }: { lines: string[] }) {
  return lines.map((line) => (
    <span key={line} className={styles.line}>
      <span>{line} </span>
    </span>
  ));
}
