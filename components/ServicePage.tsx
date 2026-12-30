"use client";

import { useRef } from "react";
import { gsap, MOTION, TALL, useGSAP } from "@/lib/gsap";
import { inkOn, LOOKS } from "@/lib/looks";
import type { Service } from "@/lib/services";
import { ButtonLink } from "./Button";
import { GrainRule } from "./GrainRule";
import { Link } from "./Motion";
import { Opening, RisingLines } from "./Opening";
import opening from "./Opening.module.css";
import { Rings } from "./Rings";
import { SplitHeading } from "./SplitHeading";
import styles from "./ServicePage.module.css";

export function ServiceHero({ service }: { service: Service }) {
  return (
    <Opening
      shape={service.shape}
      look={service.look}
      alt={service.alt}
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
      <h1
        className={styles.headline}
        data-words
        style={{ "--longest": Math.max(...service.headline.map((line) => line.length)) } as React.CSSProperties}
      >
        <RisingLines lines={service.headline} />
      </h1>
      <div className={opening.lower} data-words>
        <p>{service.intro}</p>
        <ButtonLink
          href={`/services/${service.slug}#contact`}
          variant={service.look === "acorn" || service.look === "catkin" ? "canopy" : "acorn"}
        >
          Start a project
        </ButtonLink>
      </div>
    </Opening>
  );
}

export function ServiceBody({ service }: { service: Service }) {
  const root = useRef<HTMLElement>(null);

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
    <section ref={root} className={styles.builds}>
      <div className="wrap">
        <SplitHeading>What we’d build</SplitHeading>
        <ul>
          {service.builds.map((b) => (
            <li key={b.title} data-item>
              <GrainRule />
              <h3>
                <span data-line data-grain="">{b.title}</span>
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

/** The next service, already growing. Opening it floods the screen with its colour. */
export function NextService({ service }: { service: Service }) {
  const root = useRef<HTMLAnchorElement>(null);
  const { ground } = LOOKS[service.look];
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        gsap.from("[data-next-copy] > *", {
          yPercent: 60,
          opacity: 0, // not autoAlpha: the link needs its name before it is on screen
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
    <Link
      ref={root}
      href={`/services/${service.slug}`}
      className={styles.next}
      style={{ background: ground, color: inkOn(ground) }}
    >
      <Rings shape={service.shape} look={service.look} words="[data-words]" />
      <span className={`wrap ${styles.nextCopy}`} data-next-copy>
        <small data-words>Next service</small>
        <strong data-words>{service.title}</strong>
      </span>
    </Link>
  );
}
