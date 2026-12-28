import { halfRing, LEAF, RINGS } from "@/lib/mark";
import { Logo, SmallMark } from "./Mark";
import styles from "./IdentityTiles.module.css";

/** Our own identity as a set of tiles: mark, one-colour logo, wordmark lockup and app icon. */
export function IdentityTiles() {
  return (
    <div className={styles.tiles} role="img" aria-label="The OaKDuO identity: the ring and leaf mark, the full logo and the app icon on brand colours">
      <div className={styles.mark}>
        <svg viewBox="-132 -145 232 290" preserveAspectRatio="xMidYMid slice">
          {[104, 134, 164, 194, 224, 254, 284].map((r) => (
            <path key={r} d={halfRing(r)} fill="none" stroke="var(--canopy-lift)" strokeWidth="20" />
          ))}
          <path d={RINGS} fill="var(--acorn)" />
          <path d={LEAF} fill="var(--catkin)" />
        </svg>
      </div>
      <div className={styles.logo}>
        <Logo full rings="var(--canopy)" leaf="var(--canopy)" word="var(--canopy)" />
      </div>
      <div className={styles.leaf}>
        <svg viewBox="-4 -92 100 184">
          <path d={LEAF} fill="var(--canopy)" />
        </svg>
      </div>
      <div className={styles.icon}>
        <span>
          <SmallMark />
        </span>
      </div>
    </div>
  );
}
