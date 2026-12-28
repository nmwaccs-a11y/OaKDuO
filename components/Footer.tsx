"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { halfRing, WORD_LETTERS, WORD_WIDTH } from "@/lib/mark";
import { services } from "@/lib/services";
import { site } from "@/lib/site";
import { Link } from "./Motion";
import styles from "./Footer.module.css";

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.from("[data-letter]", {
          yPercent: 115,
          duration: 1.7,
          ease: "rest",
          stagger: 0.09,
          scrollTrigger: { trigger: `.${styles.word}`, start: "top 96%" },
        });
        gsap.from("[data-foot-ring]", {
          drawSVG: "50% 50%",
          ease: "none",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: 0.6 },
        });
      });
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true },
  );

  const reach = [
    site.email && { label: site.email, href: `mailto:${site.email}` },
    site.phone && { label: site.phone, href: `tel:${site.phone.replace(/[^+\d]/g, "")}` },
    ...site.social,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer ref={root} className={styles.footer}>
      <svg viewBox="-330 -330 325 660" aria-hidden="true" className={styles.rings}>
        {[44, 74, 104, 134, 164, 194, 224, 254, 284, 314].map((r) => (
          <path key={r} data-foot-ring d={halfRing(r)} fill="none" stroke="var(--canopy)" strokeOpacity="0.24" strokeWidth="1.2" />
        ))}
      </svg>
      <div className={`wrap ${styles.top}`}>
        <p className={styles.line}>{site.tagline}</p>
        <nav aria-label="Services">
          <ul>
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <ul>
            <li>
              <Link href="/#how">How we work</Link>
            </li>
            <li>
              <Link href="/#work">Studio work</Link>
            </li>
            <li>
              <Link href={pathname === "/" ? "/#contact" : `${pathname}#contact`}>Start a project</Link>
            </li>
            {reach.map((r) => (
              <li key={r.href}>
                <a href={r.href}>{r.label}</a>
              </li>
            ))}
          </ul>
          {site.address && <address>{site.address}</address>}
        </nav>
      </div>
      <div className="wrap">
        <svg viewBox={`0 -102 ${WORD_WIDTH} 104`} aria-hidden="true" className={styles.word}>
          {WORD_LETTERS.map((d, i) => (
            <path key={i} data-letter d={d} fill="var(--canopy)" />
          ))}
        </svg>
        <p className={styles.legal}>
          © {site.name}
        </p>
      </div>
    </footer>
  );
}
