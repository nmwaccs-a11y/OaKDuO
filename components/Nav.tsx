"use client";

import { inkOn, LOOKS } from "@/lib/looks";
import { getService, services } from "@/lib/services";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "./Button";
import { Logo } from "./Mark";
import { Link } from "./Motion";
import styles from "./Nav.module.css";

const LINKS = [
  { href: "/#services", label: "What we make" },
  { href: "/#how", label: "How we work" },
  { href: "/#work", label: "Studio work" },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [top, setTop] = useState(true);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Tucks away going down the page, returns going up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setTop(y < 40);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 860px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);
  // Clear over the picture at the top of a page, in ink that reads on its ground.
  const service = getService(pathname.split("/").pop() ?? "");
  // The orange half of the logo needs something other than orange behind it.
  const plain = open || (top && service?.look === "acorn");
  const ink = open || !top || inkOn(LOOKS[service?.look ?? "sapwood"].ground) === "#0e2a22" ? "dark" : "light";

  return (
    <header className={styles.header} data-hidden={hidden && !open} data-open={open} data-clear={top} data-ink={ink} style={{ "--ground": LOOKS[service?.look ?? "sapwood"].ground } as React.CSSProperties}>
      <nav aria-label="Main" className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.logo} data-pointer="plain" onClick={close} aria-label="OaKDuO Technologies, home">
          <Logo full rings={plain ? "currentColor" : undefined} leaf={ink === "dark" ? "currentColor" : undefined} />
        </Link>
        <div ref={panel} id="menu" className={styles.panel}>
          <ul className={styles.links} data-pointer="small">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close}>
                  <span data-text={l.label}>
                    <span>{l.label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className={styles.services}>
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} onClick={close}>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href={pathname === "/" ? "/#contact" : `${pathname}#contact`} variant="glass" onClick={close}>
            Start a project
          </ButtonLink>
        </div>
        <button
          ref={toggle}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
    </header>
  );
}
