"use client";

import { useRef } from "react";
import { gsap, MOTION, SplitText, TALL, useGSAP } from "@/lib/gsap";
import styles from "./Statement.module.css";

export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Rises over the end of the hero's dive, which has just filled the screen with this colour.
      mm.add(TALL, () => {
        gsap.set(root.current, { "--overlap": "55vh" });
      });
      mm.add(MOTION, () => {
        const split = SplitText.create("p", { type: "words", tag: "span", aria: "none" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "p", start: "top 78%", end: "bottom 48%", scrub: 0.3 },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.statement} aria-label="What we do">
      <div className="wrap">
        <p>
          Somewhere in your company there is a spreadsheet everyone is afraid of. We turn it into software people trust:
          built around the way you work, with room for the company you’ll be next.
        </p>
      </div>
    </section>
  );
}
