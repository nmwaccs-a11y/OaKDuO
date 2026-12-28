import type { Metadata } from "next";
import Image from "next/image";
import { ButtonLink } from "@/components/Button";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={styles.page}>
      <Image src="/art/studio/seam.webp" alt="" fill sizes="100vw" quality={82} className={styles.picture} />
      <div className={`wrap ${styles.copy}`}>
        <h1>This branch doesn’t go anywhere</h1>
        <p>The page may have moved, or the address has a typo in it.</p>
        <ButtonLink href="/">Back to the front page</ButtonLink>
      </div>
    </section>
  );
}
