import { LOOKS } from "@/lib/looks";
import { Logo, SmallMark } from "./Mark";
import { Rings } from "./Rings";
import styles from "./Identity.module.css";

/** Our own cards on our own rings. */
export function Identity() {
  return (
    <section className={styles.table} aria-label="OaKDuO business cards, dark and light, on growth rings">
      <Rings shape="mark" look="lichen" className={styles.rings} />
      <div className={styles.cards} aria-hidden="true">
        <div className={styles.dark}>
          <SmallMark />
        </div>
        <div className={styles.light} style={{ color: LOOKS.canopy.ground }}>
          <Logo full rings="currentColor" leaf="currentColor" />
        </div>
      </div>
    </section>
  );
}
