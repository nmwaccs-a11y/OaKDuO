"use client";

import Image from "next/image";
import { useRef } from "react";
import { DESKTOP, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { services } from "@/lib/services";
import { Link } from "./Motion";
import { Picture } from "./Picture";
import { SplitHeading } from "./SplitHeading";
import styles from "./Services.module.css";

export function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // One tall picture beside the list. Whichever row is in the middle, or under the pointer, opens in it.
      mm.add(DESKTOP, () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
        const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
        let current = 0;
        let top = 1;
        let hovering = false;
        rows[0].dataset.active = "true";
        root.current!.dataset.live = "true";
        gsap.set(plates[0], { zIndex: top });

        const show = (index: number) => {
          if (index === current) return;
          delete rows[current].dataset.active;
          rows[index].dataset.active = "true";
          current = index;
          const plate = plates[index];
          gsap.set(plate, { zIndex: ++top });
          gsap.fromTo(
            plate,
            { clipPath: "inset(0% 50% 0% 50%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "door", overwrite: true },
          );
          gsap.fromTo(plate.querySelector("img"), { scale: 1.25 }, { scale: 1.02, duration: 1.7, ease: "rest", overwrite: true });
        };
        rows.forEach((row, i) =>
          ScrollTrigger.create({
            trigger: row,
            start: "top 54%",
            end: "bottom 54%",
            onToggle: (self) => {
              if (self.isActive && !hovering) show(i);
            },
          }),
        );
        const list = rows[0].parentElement!;
        const over = (e: Event) => {
          const row = (e.target as Element).closest<HTMLElement>("a")?.closest<HTMLElement>("[data-row]");
          hovering = !!row;
          if (row) show(rows.indexOf(row));
        };
        const leave = () => {
          hovering = false;
        };
        list.addEventListener("pointerover", over);
        list.addEventListener("focusin", over);
        list.addEventListener("pointerleave", leave);
        window.addEventListener("wheel", leave, { passive: true });
        return () => {
          list.removeEventListener("pointerover", over);
          list.removeEventListener("focusin", over);
          list.removeEventListener("pointerleave", leave);
          window.removeEventListener("wheel", leave);
          delete root.current?.dataset.live;
          rows.forEach((row) => delete row.dataset.active);
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" tabIndex={-1} className={styles.services}>
      <div className={`wrap ${styles.intro}`}>
        <SplitHeading>If it runs on a screen and solves a problem, we make it</SplitHeading>
      </div>
      <div className={`wrap ${styles.grid}`}>
        <ul className={styles.list}>
          {services.map((s) => (
            <li key={s.slug} data-row className={styles.row}>
              <Link href={`/services/${s.slug}`} className={styles.link}>
                <span className={styles.small}>
                  <Picture src={`/art/${s.art}/still.webp`} alt="" sizes="92vw" focus="92%" className={styles.smallFrame} />
                </span>
                <h3>{s.title}</h3>
                <span className={styles.more}>
                  <span>{s.line}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className={styles.stand} aria-hidden="true">
          <div className={styles.plates}>
            {services.map((s) => (
              <div key={s.slug} data-plate className={styles.plate}>
                <Image src={`/art/${s.art}/still.webp`} alt="" fill sizes="(max-width: 899px) 1px, 76vw" quality={82} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
