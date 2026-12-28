"use client";

import Lenis from "lenis";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { LEAF, RINGS } from "@/lib/mark";
import styles from "./Motion.module.css";

type Go = (href: string) => void;
const MotionContext = createContext<Go | null>(null);

const samePage = (url: URL) => url.pathname === window.location.pathname;

/** Smooth scrolling, scroll position after navigation, and the doors between pages: they close to form the logo. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const doors = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
  const opening = useRef<gsap.core.Timeline | null>(null);
  const target = useRef<string | null>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      const instance = new Lenis({ lerp: 0.085, anchors: false });
      lenis.current = instance;
      instance.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        instance.destroy();
        lenis.current = null;
      };
    });
    return () => mm.revert();
  }, []);

  const scrollToHash = useCallback((hash: string, immediate: boolean) => {
    const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (!el) return false;
    if (lenis.current) lenis.current.scrollTo(el, { immediate, duration: 1.3, force: true });
    else el.scrollIntoView();
    return true;
  }, []);

  // A new page is on screen: settle its scroll position, then lift the cover.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      lenis.current?.resize();
      ScrollTrigger.refresh();
      const hash = target.current ?? "";
      if (target.current !== null) {
        if (!scrollToHash(hash, true)) {
          window.scrollTo(0, 0);
          lenis.current?.scrollTo(0, { immediate: true, force: true });
        }
        target.current = null;
        document.getElementById("main")?.focus({ preventScroll: true });
      }
      if (!covering.current || !doors.current) return;
      const [left, right] = doors.current.children;
      covering.current = false;
      opening.current = gsap
        .timeline({
          delay: 0.12,
          defaults: { duration: 1.15, ease: "door" },
          onComplete: () => {
            opening.current = null;
            gsap.set(doors.current, { visibility: "hidden" });
            lenis.current?.start();
          },
        })
        .to(left, { xPercent: -101 }, 0)
        .to(right, { xPercent: 101 }, 0)
        .fromTo("#main", { scale: 1.05 }, { scale: 1, duration: 1.5, ease: "rest", clearProps: "transform" }, 0.1);
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, scrollToHash]);

  // Opened on a link such as /#work: pinned sections change the page's length, so correct once.
  useEffect(() => {
    if (!window.location.hash) return;
    const settle = () => {
      ScrollTrigger.refresh();
      scrollToHash(window.location.hash, true);
    };
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => window.removeEventListener("load", settle);
  }, [scrollToHash]);

  const go = useCallback<Go>(
    (href) => {
      const url = new URL(href, window.location.href);
      // Sections that only exist on the front page, linked from somewhere without them.
      if (samePage(url) && url.hash && !document.getElementById(url.hash.slice(1))) url.pathname = "/";
      if (samePage(url)) {
        if (url.hash) window.history.pushState(null, "", url.hash);
        if (!url.hash || !scrollToHash(url.hash, false)) {
          if (lenis.current) lenis.current.scrollTo(0, { duration: 1.3 });
          else window.scrollTo(0, 0);
        } else {
          const el = document.getElementById(url.hash.slice(1));
          el?.focus({ preventScroll: true });
        }
        return;
      }
      if (covering.current) return;
      target.current = url.hash;
      const push = () => router.push(url.pathname + url.search + url.hash, { scroll: false });
      if (!window.matchMedia(MOTION).matches || !doors.current) {
        push();
        return;
      }
      covering.current = true;
      lenis.current?.stop();
      doors.current.removeAttribute("data-intro");
      const [left, right] = doors.current.children;
      // Asked for another page while still opening: close again from wherever the doors are.
      if (opening.current) {
        opening.current.kill();
        opening.current = null;
        gsap.set("#main", { clearProps: "transform" });
      } else {
        gsap.set(left, { xPercent: -101 });
        gsap.set(right, { xPercent: 101 });
      }
      gsap.set(doors.current, { visibility: "visible" });
      gsap
        .timeline({ defaults: { duration: 0.95, ease: "door", overwrite: true }, onComplete: push })
        .to(left, { xPercent: 0 }, 0)
        .to(right, { xPercent: 0 }, 0)
        .to({}, { duration: 0.12 });
    },
    [router, scrollToHash],
  );

  return (
    <MotionContext.Provider value={go}>
      {children}
      <div ref={doors} className={styles.doors} data-intro="" aria-hidden="true">
        <div className={styles.left}>
          <svg viewBox="-84 -84 84 168">
            <path d={RINGS} fill="var(--acorn)" />
          </svg>
        </div>
        <div className={styles.right}>
          <svg viewBox="0 -84 84 168">
            <path d={LEAF} fill="var(--catkin)" />
          </svg>
        </div>
      </div>
    </MotionContext.Provider>
  );
}

/** next/link with the doors. Modified clicks and new tabs behave as normal. */
export function Link({ href, onClick, ...rest }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const go = useContext(MotionContext);
  return (
    <NextLink
      href={href}
      scroll={false}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !go) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        go(href);
      }}
      {...rest}
    />
  );
}
