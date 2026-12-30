"use client";

import { useRef } from "react";
import { gsap, MOTION, SplitText, useGSAP } from "@/lib/gsap";

/** A section heading whose lines rise into place the first time it is seen. */
export function SplitHeading({
  as: Tag = "h2",
  className,
  children,
  id,
}: {
  as?: "h1" | "h2" | "h3";
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      SplitText.create(ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        aria: "none",
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 120,
            duration: 1.6,
            ease: "rest",
            stagger: 0.11,
            scrollTrigger: { trigger: ref.current, start: "top 86%", once: true },
          }),
      });
    });
  });
  return (
    <Tag ref={ref} id={id} data-grain="" className={className}>
      {children}
    </Tag>
  );
}
