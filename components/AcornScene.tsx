"use client";

import { useRef } from "react";
import { gsap, MOTION, POINTER, useGSAP } from "@/lib/gsap";
import styles from "./AcornScene.module.css";

const TRUNK = "M-8 4C-4 -20 -6 -34 -14 -56L-6 -58L2 -42L14 -62L21 -57C10 -38 8 -20 13 4z";
const CROWN =
  "M-46 -52a24 24 0 0 1 8 -44a32 32 0 0 1 50 -22a28 28 0 0 1 42 20a25 25 0 0 1 2 48a20 20 0 0 1 -34 8a24 24 0 0 1 -38 0a20 20 0 0 1 -30 -10z";

/** The game concept: depth layers and the acorn's eyes follow the pointer; a tap makes it jump. */
export function AcornScene() {
  const root = useRef<HTMLButtonElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.to("[data-moon] circle", {
          scale: 1.035,
          transformOrigin: "50% 50%",
          duration: 2.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          stagger: 0.18,
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
        });
      });
      mm.add(POINTER, () => {
        const layers = gsap.utils.toArray<SVGGElement>("[data-depth]").map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
        }));
        const eyeX = gsap.quickTo("[data-eyes]", "x", { duration: 0.3, ease: "power2" });
        const eyeY = gsap.quickTo("[data-eyes]", "y", { duration: 0.3, ease: "power2" });
        const el = root.current!;
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          layers.forEach((l) => l.x(-nx * l.depth));
          eyeX(gsap.utils.clamp(-4, 4, (nx - 0.13) * 14));
          eyeY(gsap.utils.clamp(-3, 3, (ny - 0.29) * 12));
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  const jump = contextSafe(() => {
    if (!window.matchMedia(MOTION).matches || gsap.isTweening("[data-acorn]")) return;
    gsap
      .timeline()
      .to("[data-acorn]", { scaleY: 0.82, scaleX: 1.12, transformOrigin: "50% 100%", duration: 0.12 })
      .to("[data-acorn]", { y: -120, scaleY: 1.08, scaleX: 0.95, duration: 0.34, ease: "power2.out" })
      .to("[data-acorn]", { y: 0, duration: 0.3, ease: "power2.in" })
      .to("[data-acorn]", { scaleY: 0.86, scaleX: 1.1, duration: 0.08 })
      .to("[data-acorn]", { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" })
      .fromTo("[data-shadow]", { scale: 1 }, { scale: 0.6, transformOrigin: "50% 50%", duration: 0.34, yoyo: true, repeat: 1 }, 0.12);
  });

  return (
    <button ref={root} type="button" onClick={jump} className={styles.scene} aria-label="Make the acorn jump">
      <svg viewBox="60 0 1160 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1280" height="720" fill="#123429" />
        <g data-moon data-depth="16" fill="none">
          <circle cx="900" cy="300" r="410" stroke="#17432F" strokeWidth="46" />
          <circle cx="900" cy="300" r="330" stroke="#205239" strokeWidth="46" />
          <circle cx="900" cy="300" r="250" stroke="#3F6F3F" strokeWidth="46" />
          <circle cx="900" cy="300" r="190" fill="#D9E85B" />
          <circle cx="900" cy="300" r="138" stroke="#C3D348" strokeWidth="16" />
          <circle cx="900" cy="300" r="88" stroke="#C3D348" strokeWidth="16" />
          <circle cx="900" cy="300" r="40" stroke="#C3D348" strokeWidth="16" />
        </g>
        <g data-depth="34" fill="#1D5240">
          <path d="M-100 512L0 470C160 400 300 430 470 470S820 520 980 450s220-40 300-10l100 40V760H-100z" />
          <path transform="translate(610 500) scale(.8)" d={TRUNK + CROWN} />
        </g>
        <g data-depth="60">
          <path d="M-100 590L0 560C200 500 420 540 640 566S1080 560 1280 510l100-26V760H-100z" fill="#164434" />
          <g transform="translate(1090 560) scale(2.5)">
            <path d={TRUNK} fill="#0E2A22" />
            <path d={CROWN} fill="#1B5A43" />
            <path d="M-38 -96a32 32 0 0 1 50 -22a28 28 0 0 1 42 20a24 24 0 0 0 -34 0a30 30 0 0 0 -58 2z" fill="#2B7556" />
          </g>
        </g>
        <g data-depth="96">
          <path d="M-100 664L0 640C260 590 520 640 760 636S1120 600 1280 616l100 14V780H-100z" fill="#0E2A22" />
          <g transform="translate(800 562) scale(1.25)">
            <ellipse data-shadow cx="4" cy="66" rx="50" ry="7" fill="#0A1F19" />
            <g data-acorn>
              <path d="M-16 52v14M14 52v14" stroke="#9A4516" strokeWidth="9" strokeLinecap="round" />
              <path d="M-38 -14h76c2 34 -12 62 -38 74c-26 -12 -40 -40 -38 -74z" fill="#E58A4C" />
              <path d="M8 -14h30c2 34 -12 62 -38 74c14 -20 14 -48 8 -74z" fill="#C96C32" />
              <path d="M-46 -12c-2 -30 20 -46 46 -46s48 16 46 46c0 6 -92 6 -92 0z" fill="#1B5A43" />
              <path d="M10 -57c22 3 38 18 36 45c0 3 -14 4 -30 4.5c8 -18 6 -36 -6 -49.5z" fill="#124534" />
              <path d="M0 -58c0 -10 4 -16 12 -20" fill="none" stroke="#1B5A43" strokeWidth="8" strokeLinecap="round" />
              <g data-eyes>
                <circle cx="-14" cy="10" r="6" fill="#0E2A22" />
                <circle cx="12" cy="10" r="6" fill="#0E2A22" />
                <circle cx="-12" cy="8" r="2" fill="#F3F5EC" />
                <circle cx="14" cy="8" r="2" fill="#F3F5EC" />
              </g>
              <path d="M-6 22q5 6 10 0" fill="none" stroke="#0E2A22" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </g>
          <path d="M180 640q6 -26 22 -34q-4 20 -10 36zM200 642q14 -20 30 -20q-10 16 -24 22zM560 640q6 -22 18 -28q-2 16 -8 30zM1010 628q8 -24 22 -30q-4 18 -12 32z" fill="#1B5A43" />
        </g>
      </svg>
    </button>
  );
}
