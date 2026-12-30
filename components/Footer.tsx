"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { halfRing, WORD, WORD_LETTERS, WORD_WIDTH } from "@/lib/mark";
import { services } from "@/lib/services";
import { site } from "@/lib/site";
import { Link } from "./Motion";
import styles from "./Footer.module.css";

/** Rings inside the letters, outermost first. */
const CUT = [
  [96, "sapwood"],
  [82, "canopy"],
  [70, "catkin"],
  [56, "canopy"],
  [43, "acorn"],
  [33, "canopy"],
  [20, "sapwood"],
  [9, "canopy"],
] as const;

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
      // The name is cut from the same tree: rings open inside the letters, around the pointer or the finger.
      mm.add(MOTION, () => {
        const word = root.current!.querySelector<SVGSVGElement>(`.${styles.word}`)!;
        const rings = word.querySelector("[data-cut]");
        const to = {
          x: gsap.quickTo(rings, "x", { duration: 0.5, ease: "power3" }),
          y: gsap.quickTo(rings, "y", { duration: 0.5, ease: "power3" }),
        };
        let inside = false;
        const move = (e: { clientX: number; clientY: number }) => {
          const r = word.getBoundingClientRect();
          const k = WORD_WIDTH / r.width;
          const x = (e.clientX - r.left) * k;
          const y = (e.clientY - r.top) * k - 102;
          if (inside) {
            to.x(x);
            to.y(y);
            return;
          }
          inside = true;
          to.x(x, x);
          to.y(y, y);
          gsap.to("[data-cut] > *", { scale: 1, duration: 1.3, ease: "rest", stagger: { each: 0.03, from: "end" }, overwrite: true });
        };
        const leave = () => {
          inside = false;
          gsap.to("[data-cut] > *", { scale: 0, duration: 0.6, ease: "power3.in", stagger: 0.02, overwrite: true });
        };
        gsap.set("[data-cut] > *", { scale: 0, svgOrigin: "0 0" });
        gsap.set(rings, { visibility: "visible" });
        // Touch events go on while the page scrolls; pointer events don't.
        const mouse = (e: PointerEvent) => void (e.pointerType !== "touch" && move(e));
        const finger = (e: TouchEvent) => move(e.touches[0]);
        word.addEventListener("pointermove", mouse);
        word.addEventListener("pointerleave", leave);
        word.addEventListener("touchstart", finger, { passive: true });
        word.addEventListener("touchmove", finger, { passive: true });
        word.addEventListener("touchend", leave);
        word.addEventListener("touchcancel", leave);
        return () => {
          word.removeEventListener("pointermove", mouse);
          word.removeEventListener("pointerleave", leave);
          word.removeEventListener("touchstart", finger);
          word.removeEventListener("touchmove", finger);
          word.removeEventListener("touchend", leave);
          word.removeEventListener("touchcancel", leave);
        };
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
        <svg viewBox={`0 -102 ${WORD_WIDTH} 104`} aria-hidden="true" className={styles.word} data-cut-word="">
          {WORD_LETTERS.map((d, i) => (
            <path key={i} data-letter d={d} fill="var(--canopy)" />
          ))}
          <clipPath id="foot-word">
            <path d={WORD} />
          </clipPath>
          <g clipPath="url(#foot-word)">
            <g data-cut visibility="hidden">
              {CUT.map(([r, colour]) => (
                <g key={r}>
                  <path d={`M-1 ${-r}A${r} ${r} 0 0 0 -1 ${r}z`} fill="var(--canopy)" stroke="var(--acorn)" strokeWidth="1.1" />
                  <path d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}z`} fill={`var(--${colour})`} />
                  <path d={`M-.5 ${-r}V${r}`} stroke="var(--acorn)" />
                </g>
              ))}
            </g>
          </g>
        </svg>
        <p className={styles.legal}>
          © {site.name}
        </p>
      </div>
    </footer>
  );
}
