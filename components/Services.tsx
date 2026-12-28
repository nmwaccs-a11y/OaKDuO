"use client";

import { useRef } from "react";
import { gsap, MOTION, POINTER, useGSAP } from "@/lib/gsap";
import { services, type Tone } from "@/lib/services";
import { Link } from "./Motion";
import { ServiceIcon } from "./ServiceIcon";
import { SplitHeading } from "./SplitHeading";
import styles from "./Services.module.css";

/** Icon colours that stay readable on each background. */
export const TONES: Record<Tone, { ground: string; text: string; line: string; solid: string }> = {
  canopy: { ground: "var(--canopy)", text: "var(--sapwood)", line: "var(--acorn)", solid: "var(--catkin)" },
  leaf: { ground: "var(--leaf)", text: "var(--sapwood)", line: "var(--sapwood)", solid: "var(--catkin)" },
  catkin: { ground: "var(--catkin)", text: "var(--canopy)", line: "var(--canopy)", solid: "var(--canopy)" },
  acorn: { ground: "var(--acorn)", text: "var(--canopy)", line: "var(--canopy)", solid: "var(--canopy)" },
};

export function Services() {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
          gsap.from(row.querySelector("[data-rule]"), {
            scaleX: 0,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: row, start: "top 92%", once: true },
          });
          gsap.from(row.querySelectorAll("[data-rise]"), {
            y: 46,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: { trigger: row, start: "top 90%", once: true },
          });
        });
      });

      // A card with the service's icon travels with the pointer over the list.
      mm.add(`(min-width: 900px) and ${POINTER}`, () => {
        const el = card.current!;
        const list = root.current!.querySelector<HTMLElement>("ul")!;
        const faces = gsap.utils.toArray<HTMLElement>("[data-face]");
        gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0 });
        gsap.set(faces, { yPercent: 101 });
        const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
        const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
        const tilt = gsap.quickTo(el, "rotation", { duration: 0.7, ease: "power3" });
        let current = -1;
        let lastX = 0;

        const show = (index: number) => {
          if (index === current) return;
          const down = index > current;
          const old = faces[current];
          if (old) gsap.to(old, { yPercent: down ? -101 : 101, duration: 0.55, ease: "power3.out", overwrite: true });
          gsap.fromTo(
            faces[index],
            { yPercent: old ? (down ? 101 : -101) : 0 },
            { yPercent: 0, duration: 0.55, ease: "power3.out", overwrite: true },
          );
          const halves = faces[index].querySelectorAll("[data-half]");
          gsap.fromTo(halves, { x: (i) => (i ? 22 : -22) }, { x: 0, duration: 0.8, ease: "back.out(1.6)", overwrite: true });
          current = index;
        };
        const move = (e: PointerEvent) => {
          const home = list.getBoundingClientRect();
          const row = (e.target as Element).closest<HTMLElement>("[data-row]");
          const px = e.clientX - home.left;
          const py = e.clientY - home.top;
          if (current < 0) {
            x(px, px);
            y(py, py);
            gsap.to(el, { scale: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
          }
          x(px);
          y(py);
          tilt(gsap.utils.clamp(-14, 14, (px - lastX) * 0.7));
          lastX = px;
          if (row) show(Number(row.dataset.row));
        };
        const leave = () => {
          gsap.to(el, { scale: 0, duration: 0.4, ease: "power3.in", overwrite: "auto" });
          gsap.to(faces, { yPercent: 101, duration: 0, delay: 0.4, overwrite: true });
          current = -1;
        };
        list.addEventListener("pointermove", move);
        list.addEventListener("pointerleave", leave);
        return () => {
          list.removeEventListener("pointermove", move);
          list.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" tabIndex={-1} className={styles.services}>
      <div className="wrap">
        <SplitHeading className={styles.heading}>If it runs on a screen and solves a problem, we make it</SplitHeading>
        <div className={styles.listBox}>
          <ul>
            {services.map((s, i) => (
              <li key={s.slug} data-row={i} className={styles.row}>
                <span data-rule className={styles.rule} />
                <Link href={`/services/${s.slug}`} className={styles.link}>
                  <span data-rise className={styles.icon}>
                    <ServiceIcon name={s.icon} />
                  </span>
                  <h3 data-rise>
                    <span>{s.title}</span>
                  </h3>
                  <p data-rise>{s.line}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div ref={card} className={styles.card} aria-hidden="true">
            {services.map((s) => {
              const tone = TONES[s.tone];
              return (
                <div key={s.slug} data-face style={{ background: tone.ground }}>
                  <ServiceIcon name={s.icon} line={tone.line} solid={tone.solid} detail={tone.ground} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
