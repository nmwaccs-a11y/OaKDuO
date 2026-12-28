import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { DrawnMark } from "@/components/Mark";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={styles.page}>
      <div className={`wrap ${styles.grid}`}>
        <h1>This branch doesn’t go anywhere</h1>
        <p>The page may have moved, or the address has a typo in it.</p>
        <ButtonLink href="/" variant="canopy">
          Back to the front page
        </ButtonLink>
      </div>
      <svg viewBox="-84 -84 168 168" aria-hidden="true">
        <DrawnMark rings="var(--canopy)" leaf="var(--canopy)" />
      </svg>
    </section>
  );
}
