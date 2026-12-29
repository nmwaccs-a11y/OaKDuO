import { ButtonLink } from "./Button";
import { Opening, RisingLines } from "./Opening";
import styles from "./Opening.module.css";

export function Hero() {
  return (
    <Opening
      shape="mark"
      look="sapwood"
      alt="The OaKDuO mark with growth rings spreading out from it: fine lines on the left, solid colour on the right"
      under={
        <p data-fill className={styles.statement}>
          Somewhere in your company there is a spreadsheet everyone is afraid of. We turn it into software people trust:
          built around the way you work, with room for the company you’ll be next.
        </p>
      }
    >
      <h1 data-words>
        <RisingLines lines={["Solid software.", "Room to grow."]} />
      </h1>
      <div className={styles.lower} data-words>
        <p>
          We design and build custom software, ERP systems, websites and games for companies that have outgrown the
          spreadsheet.
        </p>
        <ButtonLink href="/#contact">Start a project</ButtonLink>
      </div>
    </Opening>
  );
}
