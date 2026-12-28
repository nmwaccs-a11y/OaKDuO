"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, TALL, useGSAP } from "@/lib/gsap";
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

/** The logo assembling itself, one rendered frame per step of scroll. */
const FRAMES = 72;
const LAST = FRAMES - 1;
const file = (n: number, small: boolean) => `/art/grow/${String(n).padStart(3, "0")}${small ? "-s" : ""}.webp`;

export function Process() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        const canvas = film.current!;
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) return;
        stage.current!.dataset.pinned = "true";

        const frames: (HTMLImageElement | undefined)[] = [];
        const reel = { frame: 0 };
        let shown = -1;
        let small = true;
        let dead = false;

        const paint = (force = false) => {
          // The nearest frame that has arrived.
          const want = Math.round(reel.frame);
          let pick = -1;
          for (let d = 0; d < FRAMES && pick < 0; d++) {
            if (frames[want - d]) pick = want - d;
            else if (frames[want + d]) pick = want + d;
          }
          if (pick < 0 || (pick === shown && !force)) return;
          shown = pick;
          const image = frames[pick]!;
          const { width, height } = canvas;
          const k = Math.max(width / image.naturalWidth, height / image.naturalHeight);
          const w = image.naturalWidth * k;
          const h = image.naturalHeight * k;
          const focus = parseFloat(getComputedStyle(canvas).getPropertyValue("--focus")) / 100;
          context.drawImage(image, (width - w) * focus, (height - h) / 2, w, h);
          canvas.dataset.ready = "true";
        };
        const size = () => {
          const ratio = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(canvas.clientWidth * ratio);
          canvas.height = Math.round(canvas.clientHeight * ratio);
          small = canvas.width < 1100 && canvas.height < 1100;
          paint(true);
        };
        const observer = new ResizeObserver(size);
        observer.observe(canvas);

        // Every eighth frame first, so scrubbing works at once, then the ones between.
        const load = async () => {
          const order = [8, 4, 2, 1].flatMap((step) =>
            Array.from({ length: Math.ceil(FRAMES / step) }, (_, i) => i * step).filter((n) => step === 8 || n % (step * 2)),
          );
          order.splice(1, 0, LAST);
          const queue = [...new Set(order)];
          const worker = async () => {
            for (let n = queue.shift(); n !== undefined && !dead; n = queue.shift()) {
              const image = new window.Image();
              image.src = file(n, small);
              try {
                await image.decode();
              } catch {
                continue;
              }
              if (dead) return;
              frames[n] = image;
              paint();
            }
          };
          await Promise.all(Array.from({ length: 6 }, worker));
        };
        ScrollTrigger.create({ trigger: root.current, start: "top bottom+=120%", once: true, onEnter: load });

        const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, pin: stage.current, start: "top top", end: "+=380%", scrub: 0.9 },
        });
        tl.to(reel, { frame: LAST, duration: 3, onUpdate: () => paint() }, 0);
        const enter = (el: HTMLElement, at: number) =>
          tl.fromTo(
            el.querySelectorAll("[data-line]"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.42, ease: "power3.out", stagger: 0.05 },
            at,
          );
        const exit = (el: HTMLElement, at: number) =>
          tl.to(el.querySelectorAll("[data-line]"), { yPercent: -110, duration: 0.26, ease: "power2.in", stagger: 0.03 }, at);
        gsap.set([steps[1], steps[2]].flatMap((el) => [...el.querySelectorAll("[data-line]")]), { yPercent: 110 });
        exit(steps[0], 0.84);
        enter(steps[1], 1.1);
        exit(steps[1], 1.8);
        enter(steps[2], 2.06);
        tl.to({}, { duration: 0.3 });

        return () => {
          dead = true;
          observer.disconnect();
          delete canvas.dataset.ready;
          delete stage.current?.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" tabIndex={-1} className={styles.process}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.film}>
          <Image
            src={file(LAST, false)}
            alt="The OaKDuO logo, assembled: an inner and an outer oak ring, a brass leaf, and more rings rising from the wall around them"
            fill
            sizes="(max-width: 859px) 200vw, 100vw"
            className={styles.last}
          />
          <canvas ref={film} aria-hidden="true" />
        </div>
        <div className={styles.shade} />
        <div className={`wrap ${styles.grid}`}>
          <SplitHeading className={styles.heading}>
            Every project grows
            <br />
            the same way
          </SplitHeading>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.name} data-step>
                <h3>
                  <span data-line>{s.name}</span>
                </h3>
                <p>
                  <span data-line>{s.text}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
