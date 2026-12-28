"use client";

import { useRef, useSyncExternalStore } from "react";
import { gsap, POINTER, ScrollTrigger, TALL, useGSAP } from "@/lib/gsap";
import { halfRing } from "@/lib/mark";
import { ButtonGhost, ButtonLink } from "./Button";
import { DrawnMark } from "./Mark";
import { RingField, type RingFieldState } from "./RingField";
import styles from "./Hero.module.css";

const OUTER_RINGS = [104, 134, 164, 194, 224, 254, 284, 314, 344, 374];
/** A point well inside the leaf, and the radius of solid colour around it, in logo units. */
const LEAF_POINT = { x: 48, y: -12, solid: 25 };

const LINES = ["Solid software.", "Room to grow."];

function Content({ ghost = false }: { ghost?: boolean }) {
  const Heading = ghost ? "p" : "h1";
  return (
    <div className={`wrap ${styles.content}`}>
      <div className={styles.copy} data-copy={ghost ? undefined : ""}>
        <Heading className={styles.title}>
          {LINES.map((line) => (
            <span key={line} className={styles.line}>
              <span>{line} </span>
            </span>
          ))}
        </Heading>
        <p className={styles.intro}>
          We design and build custom software, ERP systems, websites and games for companies that have outgrown the
          spreadsheet.
        </p>
        <div className={styles.actions}>
          {ghost ? (
            <>
              <ButtonGhost variant="canopy">Start a project</ButtonGhost>
              <ButtonGhost variant="outline">See what we make</ButtonGhost>
            </>
          ) : (
            <>
              <ButtonLink href="/#contact">Start a project</ButtonLink>
              <ButtonLink href="/#services" variant="outline">
                See what we make
              </ButtonLink>
            </>
          )}
        </div>
      </div>
      <svg viewBox="-84 -84 168 168" aria-hidden="true" className={styles.mark} data-mark={ghost ? undefined : ""}>
        <g data-zoom={ghost ? undefined : ""}>
          {!ghost &&
            OUTER_RINGS.map((r, i) => (
              <path
                key={r}
                className={styles.outer}
                style={{ "--i": i } as React.CSSProperties}
                pathLength={1}
                d={halfRing(r)}
                fill="none"
                stroke="var(--canopy-lift)"
                strokeWidth="20"
              />
            ))}
          <DrawnMark
            rings={ghost ? "var(--canopy)" : "var(--acorn)"}
            leaf={ghost ? "var(--canopy)" : "var(--catkin)"}
          />
        </g>
      </svg>
    </div>
  );
}

const watchPointer = (onChange: () => void) => {
  const query = window.matchMedia(POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function Hero() {
  // Touch screens never mount the layer under the cursor.
  const hasPointer = useSyncExternalStore(watchPointer, () => window.matchMedia(POINTER).matches, () => false);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const field = useRef<RingFieldState>({ active: false, x: 0, y: 0, cx: 0, cy: 0, unit: 3 });

  useGSAP(
    () => {
      const mark = root.current!.querySelector<SVGSVGElement>("[data-mark]")!;
      const mm = gsap.matchMedia();

      // Scrolling dives into the leaf until its colour is the next section.
      mm.add(TALL, () => {
        const zoomTo = () => {
          const box = mark.getBoundingClientRect();
          const home = stage.current!.getBoundingClientRect();
          const unit = box.width / 168;
          const x = box.left - home.left + (84 + LEAF_POINT.x) * unit;
          const y = box.top - home.top + (84 + LEAF_POINT.y) * unit;
          const far = Math.hypot(Math.max(x, home.width - x), Math.max(y, home.height - y));
          return (far * 1.08) / (LEAF_POINT.solid * unit);
        };
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              pin: stage.current,
              start: "top top",
              end: "+=150%",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          })
          .to("[data-copy]", { y: -90, autoAlpha: 0, duration: 0.26 }, 0.02)
          .fromTo(
            "[data-zoom]",
            { scale: 1 },
            { scale: zoomTo, svgOrigin: `${LEAF_POINT.x} ${LEAF_POINT.y}`, duration: 0.64, ease: "power3.in" },
            0,
          )
          .to({}, { duration: 0.36 });
      });
    },
    { scope: root },
  );

  // The pointer opens a round window onto the rings underneath.
  useGSAP(
    () => {
      const mark = root.current!.querySelector<SVGSVGElement>("[data-mark]")!;
      const mm = gsap.matchMedia();
      mm.add(POINTER, () => {
        const layer = reveal.current;
        if (!layer) return;
        const s = { x: 0, y: 0, r: 0 };
        let size = 0;
        const measure = () => {
          const box = mark.getBoundingClientRect();
          const home = stage.current!.getBoundingClientRect();
          field.current.unit = box.width / 168;
          field.current.cx = box.left - home.left + box.width / 2;
          field.current.cy = box.top - home.top + box.height / 2;
        };
        const paint = () => {
          layer.style.clipPath = `circle(${Math.max(0, s.r).toFixed(1)}px at ${s.x.toFixed(1)}px ${s.y.toFixed(1)}px)`;
          field.current.active = s.r > 0.5;
          field.current.x = s.x;
          field.current.y = s.y;
        };
        const x = gsap.quickTo(s, "x", { duration: 0.55, ease: "power3", onUpdate: paint });
        const y = gsap.quickTo(s, "y", { duration: 0.55, ease: "power3", onUpdate: paint });
        const r = gsap.quickTo(s, "r", { duration: 0.7, ease: "power3", onUpdate: paint });
        const open = (to: number) => {
          if (to !== size) r((size = to));
        };

        // One pass on arrival shows there is something underneath.
        const hint = gsap.delayedCall(2.1, () => {
          if (window.scrollY > 10) return;
          measure();
          s.x = field.current.cx;
          s.y = field.current.cy;
          open(150);
          gsap.delayedCall(0.5, () => {
            x(window.innerWidth * 0.3);
            y(window.innerHeight * 0.42);
          });
          gsap.delayedCall(1.5, () => {
            if (!touched) open(0);
          });
        });
        let touched = false;

        const move = (e: PointerEvent) => {
          const home = stage.current!.getBoundingClientRect();
          const px = e.clientX - home.left;
          const py = e.clientY - home.top;
          if (!touched) {
            touched = true;
            hint.kill();
          }
          if (window.scrollY > window.innerHeight * 0.08) return open(0);
          if (size === 0) {
            measure();
            if (s.r < 1) {
              x(px, px);
              y(py, py);
            }
          }
          x(px);
          y(py);
          const over = e.target as Element;
          open(over.closest("a") ? 0 : over.closest(`.${styles.title}, [data-mark]`) ? 210 : 120);
        };
        const close = () => open(0);
        const shut = ScrollTrigger.create({ start: () => window.innerHeight * 0.08, end: "max", onEnter: close });
        const el = stage.current!;
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", close);
        return () => {
          hint.kill();
          shut.kill();
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", close);
          layer.style.clipPath = "";
          field.current.active = false;
        };
      });
    },
    { scope: root, dependencies: [hasPointer], revertOnUpdate: true },
  );

  return (
    <section ref={root} className={styles.hero}>
      <div ref={stage} className={styles.stage}>
        <Content />
        {hasPointer && (
          <div ref={reveal} className={styles.reveal} aria-hidden="true">
            <RingField state={field} className={styles.field} />
            <Content ghost />
          </div>
        )}
      </div>
    </section>
  );
}
