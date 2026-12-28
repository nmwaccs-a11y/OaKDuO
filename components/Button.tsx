"use client";

import { useRef } from "react";
import { gsap, POINTER, useGSAP } from "@/lib/gsap";
import { Link } from "./Motion";
import styles from "./Button.module.css";

type Variant = "catkin" | "canopy" | "outline";

/** Pulls gently towards the pointer. Does nothing on touch or with reduced motion. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(POINTER, () => {
      const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const tx = Number(gsap.getProperty(el, "x"));
        const ty = Number(gsap.getProperty(el, "y"));
        x((e.clientX - (r.left - tx + r.width / 2)) * 0.28);
        y((e.clientY - (r.top - ty + r.height / 2)) * 0.36);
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

export function ButtonLink({
  href,
  variant = "catkin",
  children,
  className = "",
  onClick,
}: {
  href: string;
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useMagnet<HTMLAnchorElement>();
  return (
    <Link ref={ref} href={href} onClick={onClick} className={`${styles.button} ${styles[variant]} ${className}`}>
      <span>{children}</span>
    </Link>
  );
}

export function SubmitButton({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) {
  const ref = useMagnet<HTMLButtonElement>();
  return (
    <button ref={ref} type="submit" disabled={disabled} className={`${styles.button} ${styles.canopy}`}>
      <span>{children}</span>
    </button>
  );
}

/** Looks like a button, for the decorative copy under the cursor. */
export function ButtonGhost({ variant, children }: { variant: Variant; children: React.ReactNode }) {
  return (
    <span className={`${styles.button} ${styles[variant]}`}>
      <span>{children}</span>
    </span>
  );
}
