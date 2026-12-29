"use client";

import { useRef } from "react";
import { DESKTOP, gsap, useGSAP } from "@/lib/gsap";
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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        stage.current!.dataset.pinned = "true";
        const distance = () => track.current!.scrollWidth - window.innerWidth;
        const slide = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: stage.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        });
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
            <p>The next one could be yours.</p>
            <ButtonLink href="/#contact" variant="canopy">Start a project</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
