"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import type { Service } from "@/lib/services";
import { Link } from "./Motion";
import { ServiceIcon } from "./ServiceIcon";
import { TONES } from "./Services";
import { SplitHeading } from "./SplitHeading";
import styles from "./ServicePage.module.css";

export function ServiceHero({ service }: { service: Service }) {
  const root = useRef<HTMLElement>(null);
  const tone = TONES[service.tone];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // Scrolling away pulls the two halves apart.
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.4 };
        gsap.to('[data-half="line"]', { x: -34, ease: "none", scrollTrigger: st });
        gsap.to('[data-half="solid"]', { x: 34, ease: "none", scrollTrigger: st });
        gsap.to("[data-icon]", { yPercent: 14, ease: "none", scrollTrigger: st });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.hero} style={{ background: tone.ground, color: tone.text }}>
      <div className={`wrap ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <SplitHeading as="h1">{service.headline}</SplitHeading>
          <p>{service.intro}</p>
        </div>
        <div data-icon className={styles.icon}>
          <ServiceIcon name={service.icon} line={tone.line} solid={tone.solid} detail={tone.ground} />
        </div>
      </div>
    </section>
  );
}

export function ServiceBody({ service }: { service: Service }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-item]").forEach((item) => {
          const st = { trigger: item, start: "top 90%", once: true };
          gsap.from(item.querySelector("[data-rule]"), { scaleX: 0, duration: 1.1, ease: "power3.out", scrollTrigger: st });
          gsap.from(item.querySelectorAll("[data-rise]"), {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: st,
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section className={styles.signs}>
        <div className={`wrap ${styles.split}`}>
          <SplitHeading>Sounds familiar?</SplitHeading>
          <ul>
            {service.signs.map((sign) => (
              <li key={sign} data-item>
                <span data-rule className={styles.rule} />
                <p data-rise>{sign}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={styles.builds}>
        <div className="wrap">
          <SplitHeading>What we’d build</SplitHeading>
          <ul>
            {service.builds.map((b) => (
              <li key={b.title} data-item>
                <span data-rule className={styles.rule} />
                <h3 data-rise>{b.title}</h3>
                <p data-rise>{b.text}</p>
              </li>
            ))}
          </ul>
          <SplitHeading as="h3" className={styles.start}>
            {service.start}
          </SplitHeading>
        </div>
      </section>
    </div>
  );
}

export function NextService({ service }: { service: Service }) {
  // The contact section below is Catkin, so a Catkin service borrows Canopy here.
  const tone = TONES[service.tone === "catkin" ? "canopy" : service.tone];
  return (
    <Link href={`/services/${service.slug}`} className={styles.next} style={{ background: tone.ground, color: tone.text }}>
      <span className={`wrap ${styles.nextGrid}`}>
        <span>
          <small>Next service</small>
          <strong>{service.title}</strong>
        </span>
        <ServiceIcon name={service.icon} line={tone.line} solid={tone.solid} detail={tone.ground} />
      </span>
    </Link>
  );
}
