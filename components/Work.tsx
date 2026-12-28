"use client";

import Image from "next/image";
import { useRef } from "react";
import { DESKTOP, gsap, useGSAP } from "@/lib/gsap";
import ledger from "@/public/work/ledger.webp";
import { AcornScene } from "./AcornScene";
import { ButtonLink } from "./Button";
import { IdentityTiles } from "./IdentityTiles";
import { SplitHeading } from "./SplitHeading";
import styles from "./Work.module.css";

const SIZES = "(min-width: 900px) 64vw, 92vw";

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
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -4 },
            {
              xPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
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

          <article data-panel className={styles.panel}>
            <div className={styles.picture} style={{ background: "var(--catkin)" }}>
              <div data-drift className={styles.drift}>
                <Image
                  src={ledger}
                  alt="An ERP overview screen: open orders, value to ship, a list of orders with their status, and stock levels with low items marked"
                  sizes={SIZES}
                  className={styles.shot}
                />
              </div>
            </div>
            <h3>Ledger</h3>
            <p>ERP concept. The day’s orders and the shelf that’s about to run out, on one screen.</p>
          </article>

          <article data-panel className={styles.panel}>
            <div className={styles.picture}>
              <AcornScene />
            </div>
            <h3>Worlds with deep roots</h3>
            <p>Game concept. Go on, press the acorn.</p>
          </article>

          <article data-panel className={styles.panel}>
            <div className={styles.picture}>
              <IdentityTiles />
            </div>
            <h3>OaKDuO</h3>
            <p>Our own identity: growth rings on one side, an oak leaf on the other, one O between them.</p>
          </article>

          <div data-panel className={styles.next}>
            <p>The next one could be yours.</p>
            <ButtonLink href="/#contact" variant="canopy">
              Start a project
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
