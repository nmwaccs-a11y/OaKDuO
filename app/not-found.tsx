import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { Rings } from "@/components/Rings";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={styles.page}>
      <Rings shape="solve" look="sapwood" words="[data-words]" />
      <div className={`wrap ${styles.copy}`}>
        <div data-words>
        <h1>This branch doesn’t go anywhere</h1>
        <p>The page may have moved, or the address has a typo in it.</p>
        </div>
        <ButtonLink href="/">Back to the front page</ButtonLink>
      </div>
    </section>
  );
}
