"use client";

import { useCallback, useRef } from "react";
import type { ArtName } from "@/lib/art";
import { gsap, SplitText, TALL, useGSAP } from "@/lib/gsap";
import { Relight } from "./Relight";
import styles from "./Opening.module.css";

/**
 * A page's first two scenes. The sculpture fills the screen; scrolling parts it at the gap
 * between its halves, like doors, and what is behind comes forward. Text marked [data-fill]
 * in the second scene darkens word by word.
 */
export function Opening({
  name,
  alt,
  tone,
  under,
  children,
}: {
  name: ArtName;
  alt: string;
  /** Colours of the first scene; `light` pictures carry dark text. */
  tone: { ground: string; text: string; light: boolean };
  under: React.ReactNode;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const split = useRef(0);
  const seam = useRef(0);
  const onSeam = useCallback((x: number) => {
    seam.current = x;
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        const el = over.current!;
        stage.current!.dataset.pinned = "true";
        const edges = gsap.utils.toArray<HTMLElement>("[data-edge]");
        const words = SplitText.create("[data-fill]", { type: "words", tag: "span", aria: "none" }).words;
        const door = { open: 0 };

        // Both halves slide away from the gap in the logo.
        const part = () => {
          const width = el.clientWidth;
          const seamX = seam.current;
          const gap = door.open * Math.max(seamX, width - seamX) * 1.02;
          split.current = gap;
          const l = (seamX - gap).toFixed(1);
          const r = (seamX + gap).toFixed(1);
          el.style.clipPath = gap
            ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px 0, ${l}px 100%, ${r}px 100%, ${r}px 0, ${l}px 0)`
            : "";
          el.style.visibility = door.open >= 1 ? "hidden" : "";
          const moving = gap && door.open < 1 ? 1 : 0;
          gsap.set(edges[0], { x: Number(l), autoAlpha: moving });
          gsap.set(edges[1], { x: Number(r), autoAlpha: moving });
        };

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              pin: stage.current,
              start: "top top",
              end: "+=280%",
              scrub: 0.8,
              onRefresh: part,
            },
          })
          .to("[data-copy]", { y: -70, autoAlpha: 0, duration: 0.4, ease: "power1.in" }, 0.02)
          .to(door, { open: 1, duration: 1.25, ease: "power2.inOut", onUpdate: part }, 0.14)
          .fromTo("[data-under]", { scale: 1.09 }, { scale: 1, duration: 1.2, ease: "power2.out" }, 0.3)
          .fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: { amount: 1.5 }, duration: 0.2 }, 0.95)
          .to({}, { duration: 0.35 });

        return () => {
          delete stage.current?.dataset.pinned;
          el.style.clipPath = "";
          el.style.visibility = "";
          split.current = 0;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.opening} data-light={tone.light}>
      <div ref={stage} className={styles.stage}>
        <div
          ref={over}
          className={styles.over}
          style={{ "--ground": tone.ground, color: tone.text } as React.CSSProperties}
        >
          <div className={styles.art}>
            <Relight name={name} alt={alt} priority split={split} onSeam={onSeam} />
          </div>
          <div className={styles.scrim} />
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
        <i data-edge className={styles.edge} aria-hidden="true" />
        <i data-edge className={styles.edge} aria-hidden="true" />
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
