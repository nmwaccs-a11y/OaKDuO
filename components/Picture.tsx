"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import styles from "./Picture.module.css";

/** A photograph that opens from a line down its middle, then drifts a little as it passes. */
export function Picture({
  src,
  alt,
  sizes,
  className = "",
  focus = "50%",
  drift = true,
  children,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  focus?: string;
  drift?: boolean;
  children?: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const inner = root.current!.firstElementChild;
        const image = root.current!.querySelector("img");
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 82%", once: true } })
          .fromTo(inner, { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "door" })
          .fromTo(image, { scale: 1.28 }, { scale: 1.08, duration: 2.1, ease: "rest" }, 0.15);
        if (drift)
          gsap.fromTo(
            image,
            { yPercent: -3.5 },
            { yPercent: 3.5, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
          );
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className={`${styles.frame} ${className}`}>
      <div className={styles.inner}>
        <Image src={src} alt={alt} fill sizes={sizes} quality={82} style={{ objectFit: "cover", objectPosition: `${focus} 50%` }} />
        {children}
      </div>
    </div>
  );
}
