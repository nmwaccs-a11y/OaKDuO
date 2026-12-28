"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, TALL, useGSAP } from "@/lib/gsap";
import { SplitHeading } from "./SplitHeading";
import styles from "./Material.module.css";

/** The gap in the logo, close enough to touch. The picture grows until it is the whole room. */
export function Material() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        const wide = window.innerWidth > 859;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom bottom", scrub: 0.6 },
          })
          .fromTo(
            "[data-frame]",
            { clipPath: wide ? "inset(14% 34% 14% 34%)" : "inset(12% 20% 12% 20%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: "power2.inOut" },
          )
          .fromTo("[data-frame] img", { scale: 1.32 }, { scale: 1.02, duration: 1, ease: "power1.out" }, 0);
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className={styles.material}>
      <div className={styles.room}>
        <div data-frame className={styles.frame}>
          <Image
            src="/art/studio/seam.webp"
            alt="Close-up of the logo’s centre: polished oak with its growth rings on one side, a brass edge on the other"
            fill
            sizes="(max-width: 859px) 180vw, 100vw"
            quality={82}
            className={styles.image}
          />
          <div className={styles.shade} />
        </div>
        <div className={`wrap ${styles.copy}`}>
          <SplitHeading>
            Made properly,
            <br />
            all the way through
          </SplitHeading>
          <p>
            Most of the care goes where you’ll never look: how the data is kept, how it’s tested, how it’s handed over.
            It’s what keeps a system standing when your company doubles.
          </p>
        </div>
      </div>
    </section>
  );
}
