"use client";

import { useRef, useSyncExternalStore } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { SplitHeading } from "./SplitHeading";
import styles from "./Proof.module.css";

type Reading = { seconds: number; others: number; cookies: number };

let reading: Reading | null = null;
/** Read once, from the browser's own timings. Nothing is sent anywhere. */
function read(): Reading | null {
  if (reading) return reading;
  const paint = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
  const page = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const ms = paint ?? page?.domContentLoadedEventEnd;
  if (!ms) return null;
  const hosts = new Set(
    performance
      .getEntriesByType("resource")
      .map((entry) => new URL(entry.name, window.location.href))
      .filter((url) => url.protocol.startsWith("http") && url.host !== window.location.host)
      .map((url) => url.host),
  );
  reading = {
    seconds: ms / 1000,
    others: hosts.size,
    cookies: document.cookie ? document.cookie.split(";").length : 0,
  };
  return reading;
}
const never = () => () => {};

/** Evidence instead of adjectives: what this very page did on the visitor's device. */
export function Proof() {
  const root = useRef<HTMLElement>(null);
  const now = useSyncExternalStore(never, read, () => null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-item]").forEach((item, i) => {
          const st = { trigger: item, start: "top 88%", once: true };
          gsap.from(item.querySelector("[data-rule]"), { scaleX: 0, duration: 1.6, ease: "rest", delay: i * 0.12, scrollTrigger: st });
          gsap.from(item.querySelectorAll("[data-line]"), { yPercent: 112, duration: 1.5, ease: "rest", delay: 0.1 + i * 0.12, scrollTrigger: st });
        });
      });
    },
    { scope: root, dependencies: [!!now], revertOnUpdate: true },
  );

  const facts = now && [
    {
      value: now.seconds < 9.95 ? now.seconds.toFixed(1) : String(Math.round(now.seconds)),
      unit: "s",
      text: "from asking for this site to seeing it, on your device and your connection",
    },
    {
      value: String(now.others),
      text: now.others === 1 ? "other company was told you came here" : "other companies were told you came here",
    },
    { value: String(now.cookies), text: now.cookies === 1 ? "cookie was left behind" : "cookies were left behind" },
  ];

  return (
    <section ref={root} className={styles.proof}>
      <div className="wrap">
        <div className={styles.top}>
          <SplitHeading>
            Don’t take our word for it.
            <br />
            Check this page
          </SplitHeading>
          <p>
            {now && "Your browser measured these a moment ago. "}
            Every page here also works from the keyboard alone, holds still for people who prefer less motion, and can be
            read with scripts turned off. We’d build yours the same way.
          </p>
        </div>
        {facts && (
          <ul className={styles.facts}>
            {facts.map((f) => (
              <li key={f.text} data-item>
                <span data-rule className={styles.rule} />
                <p className={styles.value}>
                  <span data-line>
                    {f.value}
                    {f.unit && <small>{f.unit}</small>}
                  </span>
                </p>
                <p className={styles.text}>{f.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
