import { TONES } from "@/lib/art";
import { ButtonLink } from "./Button";
import { Opening, RisingLines } from "./Opening";
import styles from "./Opening.module.css";

export function Hero() {
  return (
    <Opening
      name="hero"
      alt="The OaKDuO logo as an object: two half rings cut from oak on the left, a brass oak leaf on the right, on a dark green wall carved with more rings"
      tone={TONES.canopy}
      under={
        <p data-fill className={styles.statement}>
          Somewhere in your company there is a spreadsheet everyone is afraid of. We turn it into software people trust:
          built around the way you work, with room for the company you’ll be next.
        </p>
      }
    >
      <h1>
        <RisingLines lines={["Solid software.", "Room to grow."]} />
      </h1>
      <div className={styles.lower}>
        <p>
          We design and build custom software, ERP systems, websites and games for companies that have outgrown the
          spreadsheet.
        </p>
        <ButtonLink href="/#contact">Start a project</ButtonLink>
      </div>
    </Opening>
  );
}
