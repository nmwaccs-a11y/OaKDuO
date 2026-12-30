"use client";

import { useRef } from "react";
import { gsap, NARROW, TALL, useGSAP } from "@/lib/gsap";
import { inkOn, LOOKS } from "@/lib/looks";
import { services } from "@/lib/services";
import { Link } from "./Motion";
import { Rings, type RingsHandle } from "./Rings";
import { SplitHeading } from "./SplitHeading";
import styles from "./Services.module.css";

const COUNT = services.length;
/** Each service holds still for this share of its scroll, then the next one grows out of it. */
const HOLD = 0.38;

export function Services() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rings = useRef<RingsHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(TALL, () => {
        const el = stage.current!;
        el.dataset.pinned = "true";
        rings.current?.measure();
        const items = gsap.utils.toArray<HTMLElement>("[data-service]");
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const grow = gsap.parseEase("power2.inOut");
        const narrow = window.matchMedia(NARROW);
        let shown = -1;

        const show = (index: number) => {
          if (index === shown) return;
          const down = index > shown;
          const before = items[shown];
          const next = items[index];
          if (before) {
            delete before.dataset.active;
            gsap.to(before.querySelectorAll("[data-line]"), { yPercent: down ? -112 : 112, duration: 0.45, ease: "power3.in", overwrite: true });
          }
          next.dataset.active = "true";
          gsap.fromTo(
            next.querySelectorAll("[data-line]"),
            { yPercent: down ? 112 : -112 },
            { yPercent: 0, duration: shown < 0 ? 0 : 1, delay: shown < 0 ? 0 : 0.32, ease: "rest", stagger: 0.07, overwrite: true },
          );
          names.forEach((n, i) => (n.dataset.active = String(i === index)));
          // On a phone the row of names slides, so the one on screen always comes first.
          const row = names[index].parentElement!;
          gsap.to(row, { x: narrow.matches ? -names[index].offsetLeft : 0, duration: shown < 0 ? 0 : 0.9, ease: "rest", overwrite: true });
          shown = index;
          // The ink changes with the ground it is written on.
          el.style.setProperty("--ink", inkOn(LOOKS[services[index].look].ground));
        };

        // Pointing at a name lets that service sprout inside the one on screen, before you go there.
        // `rest` first brings a half-finished change to its nearer end, so there is one service to sprout from.
        const sprout = { index: 0, size: 0, rest: 0, at: 0, open: false };
        const reel = { at: 0 };
        const paint = () => {
          const i = Math.min(COUNT - 1, Math.floor(reel.at));
          const part = reel.at - i;
          const turn = i === COUNT - 1 ? 0 : grow(gsap.utils.clamp(0, 1, (part - HOLD) / (1 - HOLD)));
          const next = Math.min(COUNT - 1, i + 1);
          const near = turn > 0.42 ? 1 : 0;
          const r = rings.current;
          if (r) {
            const small = sprout.rest === 1 && sprout.size > 0;
            const from = small && near ? next : i;
            const to = small ? sprout.index : next;
            r.from = services[from].shape;
            r.a = LOOKS[services[from].look];
            r.to = services[to].shape;
            r.b = LOOKS[services[to].look];
            r.turn = small ? (to === from ? 0 : sprout.size) : turn + (near - turn) * sprout.rest;
          }
          show(near ? next : i);
        };
        let play: gsap.core.Timeline | null = null;
        const move = () => {
          play?.kill();
          return (play = gsap.timeline({ onUpdate: paint }));
        };
        const open = (index: number) => {
          // Going from name to name: the last one closes before the next one opens.
          const tl = move();
          if (sprout.size && sprout.index !== index) tl.to(sprout, { size: 0, duration: 0.2, ease: "power2.in" });
          tl.call(() => {
            sprout.index = index;
          });
          if (sprout.rest < 1) tl.to(sprout, { rest: 1, duration: 0.35 * (1 - sprout.rest), ease: "power2.inOut" });
          tl.to(sprout, { size: 0.33, duration: 0.9, ease: "back.out(1.5)" });
          sprout.open = true;
          sprout.at = reel.at;
        };
        const close = () => {
          sprout.open = false;
          move().to(sprout, { size: 0, duration: 0.4, ease: "power2.inOut" }).to(sprout, { rest: 0, duration: 0.5, ease: "power2.inOut" });
        };
        const scene = gsap.to(reel, {
          at: COUNT - 1 + HOLD,
          ease: "none",
          onUpdate: () => {
            if (sprout.open && Math.abs(reel.at - sprout.at) > 0.04) close();
            paint();
          },
          scrollTrigger: { trigger: el, pin: true, start: "top top", end: () => `+=${COUNT * (narrow.matches ? 70 : 85)}%`, scrub: 0.6 },
        });
        gsap.set(items.flatMap((item) => [...item.querySelectorAll("[data-line]")]), { yPercent: 112 });
        paint();

        // Tabbing to a service, or choosing its name, brings it on screen.
        const bring = (index: number) => {
          const st = scene.scrollTrigger!;
          const to = (index + HOLD * 0.4) / (COUNT - 1 + HOLD);
          window.scrollTo(0, st.start + to * (st.end - st.start));
        };
        const focus = (e: FocusEvent) => {
          const link = e.target as HTMLElement;
          const index = items.findIndex((item) => item.contains(link));
          if (index >= 0 && index !== shown && link.matches(":focus-visible")) bring(index);
        };
        const press = (e: Event) => {
          const index = names.indexOf(e.currentTarget as HTMLElement);
          if (index >= 0) bring(index);
        };
        const point = (e: PointerEvent) => {
          if (e.pointerType !== "touch") open(names.indexOf(e.currentTarget as HTMLElement));
        };
        // A sideways swipe goes one service on or back.
        let from: Touch | null = null;
        const down = (e: TouchEvent) => {
          from = e.touches.length === 1 ? e.touches[0] : null;
        };
        const up = (e: TouchEvent) => {
          if (!from) return;
          const x = e.changedTouches[0].clientX - from.clientX;
          const y = e.changedTouches[0].clientY - from.clientY;
          from = null;
          if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.6) bring(gsap.utils.clamp(0, COUNT - 1, shown - Math.sign(x)));
        };
        el.addEventListener("touchstart", down, { passive: true });
        el.addEventListener("touchend", up);
        names.forEach((n) => {
          n.addEventListener("pointerenter", point);
          n.addEventListener("pointerleave", close);
        });
        el.addEventListener("focusin", focus);
        names.forEach((n) => n.addEventListener("click", press));
        return () => {
          el.removeEventListener("focusin", focus);
          el.removeEventListener("touchstart", down);
          el.removeEventListener("touchend", up);
          names.forEach((n) => {
            n.removeEventListener("click", press);
            n.removeEventListener("pointerenter", point);
            n.removeEventListener("pointerleave", close);
          });
          play?.kill();
          items.forEach((item) => delete item.dataset.active);
          delete el.dataset.pinned;
        };
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="services"
      tabIndex={-1}
      className={styles.services}
      style={{ "--ground": LOOKS[services[0].look].ground } as React.CSSProperties}
    >
      <div className={`wrap ${styles.intro}`}>
        <SplitHeading>If it runs on a screen and solves a problem, <span style={{ whiteSpace: "nowrap" }}>we make it</span></SplitHeading>
      </div>
      <div ref={stage} className={styles.stage}>
        <div className={styles.live}>
          <Rings shape={services[0].shape} look={services[0].look} words="[data-words]" handle={rings} />
        </div>
        <ul className={styles.list}>
          {services.map((s) => (
            <li
              key={s.slug}
              data-service
              className={styles.item}
              style={{ "--ground": LOOKS[s.look].ground, "--own-ink": inkOn(LOOKS[s.look].ground), "--still": `url(/rings/${s.shape}-${s.look}.webp)` } as React.CSSProperties}
            >
              <div className={`wrap ${styles.words}`}>
                <Link href={`/services/${s.slug}`} className={styles.link} data-words>
                  <h3>
                    <span data-line>{s.title}</span>
                  </h3>
                  <p>
                    <span data-line>{s.line}</span>
                  </p>
                  <span className={styles.more}>
                    <span data-line>
                      See how <span className="srOnly">we approach {s.title.toLowerCase()}</span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 12h16M13 5l7 7-7 7" />
                      </svg>
                    </span>
                  </span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.names} data-pointer="small" aria-hidden="true">
          {services.map((s) => (
            <button key={s.slug} type="button" tabIndex={-1} data-name>
              {s.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
