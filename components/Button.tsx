"use client";

import { useRef } from "react";
import { gsap, POINTER, useGSAP } from "@/lib/gsap";
import { Link } from "./Motion";
import styles from "./Button.module.css";

type Variant = "acorn" | "canopy" | "glass";

/** Pulls gently towards the pointer. Does nothing on touch or with reduced motion. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(POINTER, () => {
      const x = gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const tx = Number(gsap.getProperty(el, "x"));
        const ty = Number(gsap.getProperty(el, "y"));
        x((e.clientX - (r.left - tx + r.width / 2)) * 0.2);
        y((e.clientY - (r.top - ty + r.height / 2)) * 0.28);
      };
      const leave = () => {
        x(0);
        y(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
  return ref;
}

function Face({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span className={styles.label}>{children}</span>
      <span className={styles.tip} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
        </svg>
        <svg viewBox="0 0 24 24">
          <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
        </svg>
      </span>
    </>
  );
}

/** Two halves either side of a gap, like the logo. The gap opens under the pointer, and rings fill both halves from where it came in. */
export function ButtonLink({
  href,
  variant = "acorn",
  children,
  onClick,
}: {
  href: string;
  variant?: Variant;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const ref = useMagnet<HTMLAnchorElement>();
  return (
    <Link ref={ref} href={href} onClick={onClick} data-button="" className={`${styles.button} ${styles[variant]}`}>
      <Face>{children}</Face>
    </Link>
  );
}

export function SubmitButton({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) {
  const ref = useMagnet<HTMLButtonElement>();
  return (
    <button ref={ref} type="submit" disabled={disabled} data-button="" className={`${styles.button} ${styles.canopy}`}>
      <Face>{children}</Face>
    </button>
  );
}
