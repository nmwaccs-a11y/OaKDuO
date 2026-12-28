"use client";

import { useRef } from "react";
import { DESKTOP, gsap, useGSAP } from "@/lib/gsap";
import { ButtonLink } from "./Button";
import { Picture } from "./Picture";
import { SplitHeading } from "./SplitHeading";
import styles from "./Work.module.css";

const SIZES = "(min-width: 900px) 74vw, 92vw";

const PIECES = [
  {
    title: "Ledger",
    text: "ERP concept. The day’s orders and the shelf that’s about to run out, on one screen.",
    src: "/art/studio/ledger.webp",
    alt: "A brass-edged screen on an oak shelf showing an ERP overview: open orders, value to ship, a list of orders and stock levels with low items marked",
  },
  {
    title: "Worlds with deep roots",
    text: "Game concept. A small oak hero, out late under a moon with growth rings.",
    src: "/art/studio/world.webp",
    alt: "A game scene in carved relief: a smiling acorn stands on dark green hills under a pale moon ringed like a tree",
  },
  {
    title: "OaKDuO",
    text: "Our own identity: growth rings on one side, an oak leaf on the other, one O between them.",
    src: "/art/studio/identity.webp",
    alt: "OaKDuO business cards on a slice of oak: dark green with the mark in brass, ivory with the full logo in green",
  },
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
        gsap.utils.toArray<HTMLElement>("[data-panel] img").forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -3.4 },
            {
              xPercent: 3.4,
              ease: "none",
              scrollTrigger: { trigger: el.closest("[data-panel]"), containerAnimation: slide, start: "left right", end: "right left", scrub: true },
            },
          );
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
              Concepts we designed to show how we think, made with sample data. Client projects will join them here as
              they launch.
            </p>
          </div>

          {PIECES.map((p) => (
            <article key={p.title} data-panel className={styles.panel}>
              <div className={styles.picture}>
                <Picture src={p.src} alt={p.alt} sizes={SIZES} drift={false} className={styles.shot} />
              </div>
              <div className={styles.caption}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </article>
          ))}

          <div data-panel className={styles.next}>
            <p>The next one could be yours.</p>
            <ButtonLink href="/#contact">Start a project</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
