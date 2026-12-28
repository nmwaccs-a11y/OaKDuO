"use client";

import { useRef } from "react";
import { TONES } from "@/lib/art";
import { gsap, MOTION, TALL, useGSAP } from "@/lib/gsap";
import type { Service } from "@/lib/services";
import { ButtonLink } from "./Button";
import { Link } from "./Motion";
import { Opening, RisingLines } from "./Opening";
import opening from "./Opening.module.css";
import { Picture } from "./Picture";
import { SplitHeading } from "./SplitHeading";
import styles from "./ServicePage.module.css";

export function ServiceHero({ service }: { service: Service }) {
  return (
    <Opening
      name={service.art}
      alt={service.alt}
      tone={TONES[service.tone]}
      under={
        <div className={opening.signs}>
          <h2>Sounds familiar?</h2>
          <ul>
            {service.signs.map((sign) => (
              <li key={sign} data-fill>
                {sign}
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <h1 className={styles.headline}>
        <RisingLines lines={service.headline} />
      </h1>
      <div className={opening.lower}>
        <p>{service.intro}</p>
        <ButtonLink href={`/services/${service.slug}#contact`} variant={TONES[service.tone].light ? "canopy" : "catkin"}>
          Start a project
        </ButtonLink>
      </div>
    </Opening>
  );
}

export function ServiceBody({ service }: { service: Service }) {
  const root = useRef<HTMLElement>(null);
  const dark = !TONES[service.tone].light;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-item]").forEach((item) => {
          const st = { trigger: item, start: "top 88%", once: true };
          gsap.from(item.querySelector("[data-rule]"), { scaleX: 0, duration: 1.7, ease: "rest", scrollTrigger: st });
          gsap.from(item.querySelectorAll("[data-line]"), {
            yPercent: 115,
            duration: 1.5,
            ease: "rest",
            stagger: 0.12,
            scrollTrigger: st,
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.builds} data-dark={dark}>
      <div className="wrap">
        <SplitHeading>What we’d build</SplitHeading>
        <ul>
          {service.builds.map((b) => (
            <li key={b.title} data-item>
              <span data-rule className={styles.rule} />
              <h3>
                <span data-line>{b.title}</span>
              </h3>
              <p>
                <span data-line>{b.text}</span>
              </p>
            </li>
          ))}
        </ul>
        <SplitHeading as="h3" className={styles.start}>
          {service.start}
        </SplitHeading>
      </div>
    </section>
  );
}

/** The next service, waiting behind the seam. */
export function NextService({ service }: { service: Service }) {
  const root = useRef<HTMLAnchorElement>(null);
  const tone = TONES[service.tone];
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        gsap.from("[data-next-copy] > *", {
          yPercent: 60,
          autoAlpha: 0,
          duration: 1.4,
          ease: "rest",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 45%", once: true },
        });
      });
    },
    { scope: root },
  );
  return (
    <Link ref={root} href={`/services/${service.slug}`} className={styles.next} style={{ "--ground": tone.ground, color: tone.text } as React.CSSProperties}>
      <Picture src={`/art/${service.art}/still.webp`} alt="" sizes="(max-width: 859px) 200vw, 100vw" focus="78%" className={styles.nextPicture} />
      <span className={`wrap ${styles.nextCopy}`} data-next-copy>
        <small>Next service</small>
        <strong>{service.title}</strong>
      </span>
    </Link>
  );
}
