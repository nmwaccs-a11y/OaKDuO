"use client";

import { useRef } from "react";
import { DESKTOP, gsap, MOTION, useGSAP } from "@/lib/gsap";
import { AcornRun } from "./AcornRun";
import { ButtonLink } from "./Button";
import { Identity } from "./Identity";
import { Ledger } from "./Ledger";
import { SplitHeading } from "./SplitHeading";
import styles from "./Work.module.css";

const PIECES = [
  { title: "Ledger", text: "ERP concept. Ship an order and watch the shelf, the total and the warning follow.", piece: <Ledger /> },
  { title: "Worlds with deep roots", text: "Game concept. One acorn, one button, and hills made of tree rings.", piece: <AcornRun /> },
  { title: "OaKDuO", text: "Our own identity: growth rings on one side, an oak leaf on the other, one O between them.", piece: <Identity /> },
];

export function Work() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const slice = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // A slice of oak rolls along under the work, one turn for every length of its own edge.
      const roll = (part: number, start = -1) => {
        const log = slice.current!;
        const size = log.offsetWidth;
        const run = gsap.utils.interpolate(start * size, window.innerWidth + (start < 0 ? 0 : -(1 + start) * size), part);
        gsap.set(log, { x: run, rotation: (run / (Math.PI * size)) * 360 });
      };
      // On a phone the work is a row to swipe through, and the slice rolls under the finger.
      mm.add(`(max-width: 899px) and ${MOTION}`, () => {
        const el = row.current!;
        const swipe = () => roll(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth), 0.35);
        swipe();
        el.addEventListener("scroll", swipe, { passive: true });
        return () => el.removeEventListener("scroll", swipe);
      });
      mm.add(DESKTOP, () => {
        stage.current!.dataset.pinned = "true";
        roll(0);
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        const reel = { at: 0 };
        const slide = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            pin: stage.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        });
        slide.to(track.current, { x: () => -distance() }, 0).to(reel, { at: 1, onUpdate: () => roll(reel.at) }, 0);
        // Keyboard focus inside the track has to bring its panel into view.
        const el = track.current!;
        const focus = (e: FocusEvent) => {
          const st = slide.scrollTrigger!;
          const panel = (e.target as Element).closest<HTMLElement>("[data-panel]");
          if (!panel || !(e.target as Element).matches(":focus-visible")) return;
          stage.current!.scrollLeft = 0;
          const to = gsap.utils.clamp(0, distance(), panel.offsetLeft - window.innerWidth * 0.12);
          window.scrollTo(0, st.start + (to / distance()) * (st.end - st.start));
        };
        el.addEventListener("focusin", focus);
        return () => {
          el.removeEventListener("focusin", focus);
          delete stage.current?.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" tabIndex={-1} className={styles.work}>
      <div ref={stage} className={styles.stage}>
        <div ref={track} className={styles.track}>
          <div className={styles.intro}>
            <SplitHeading>From the studio</SplitHeading>
            <p>
              Three things of our own, made to be used rather than looked at. Ship the order. Play the game. Client
              projects will join them here as they launch.
            </p>
          </div>

          <div ref={row} className={styles.row}>
          {PIECES.map((p) => (
            <article key={p.title} data-panel className={styles.panel}>
              <div className={styles.piece}>{p.piece}</div>
              <div className={styles.caption}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </article>
          ))}

          <div data-panel className={styles.next}>
            <p data-grain="">The next one could be yours.</p>
            <ButtonLink href="/#contact" variant="canopy">Start a project</ButtonLink>
          </div>
          </div>
        </div>
        <div ref={slice} className={styles.slice} aria-hidden="true">
          <svg viewBox="-50 -50 100 100">
            <circle r="50" fill="var(--canopy)" />
            <circle r="42" fill="var(--sapwood)" />
            <circle r="35" cx="1" fill="var(--canopy)" />
            <circle r="26" cx="2" fill="var(--catkin)" />
            <circle r="18" cx="3" fill="var(--canopy)" />
            <circle r="9" cx="4" fill="var(--acorn)" />
            <path d="M4 0 46 -14" stroke="var(--canopy)" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}
