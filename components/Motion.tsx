"use client";

import Lenis from "lenis";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { LOOKS } from "@/lib/looks";
import { getService } from "@/lib/services";
import styles from "./Motion.module.css";

type Go = (href: string, x?: number, y?: number) => void;
const MotionContext = createContext<Go | null>(null);

/** The page's own ground, so the flood that covers the old page is already the first colour of the new one. */
const groundOf = (path: string) => LOOKS[getService(path.split("/").pop() ?? "")?.look ?? "sapwood"].ground;
const samePage = (url: URL) => url.pathname === window.location.pathname;

/** Smooth scrolling, scroll position after navigation, and the rings that carry one page into the next. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const flood = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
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
      if (!covering.current || !flood.current) return;
      covering.current = false;
      // Same colour underneath, so it only has to step aside.
      gsap.to(flood.current, {
        autoAlpha: 0,
        duration: 0.45,
        delay: 0.1,
        ease: "power1.out",
        onComplete: () => lenis.current?.start(),
      });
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
    (href, x = window.innerWidth / 2, y = window.innerHeight / 2) => {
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
      if (!window.matchMedia(MOTION).matches || !flood.current) {
        push();
        return;
      }
      covering.current = true;
      lenis.current?.stop();
      // Rings from where you pressed, each a brand colour, the last one the ground of the next page.
      const layers = [...flood.current.children] as HTMLElement[];
      const ground = groundOf(url.pathname);
      const colours = ["var(--canopy)", ground === LOOKS.acorn.ground ? "var(--catkin)" : "var(--acorn)", ground];
      const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 4;
      gsap.killTweensOf(flood.current);
      gsap.set(flood.current, { autoAlpha: 1 });
      const tl = gsap.timeline({
        onComplete: () => {
          // Back to the top while covered, so the next page doesn't open part-way through its first scene.
          window.scrollTo(0, 0);
          push();
        },
      });
      layers.forEach((layer, i) => {
        layer.style.background = colours[i];
        tl.fromTo(
          layer,
          { clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${far}px at ${x}px ${y}px)`, duration: 0.95, ease: "power3.inOut" },
          i * 0.11,
        );
      });
    },
    [router, scrollToHash],
  );

  return (
    <MotionContext.Provider value={go}>
      {children}
      <div ref={flood} className={styles.flood} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </MotionContext.Provider>
  );
}

/** next/link with the flood. Modified clicks and new tabs behave as normal. */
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
        // A key press has no position; start from the link itself.
        const r = event.currentTarget.getBoundingClientRect();
        go(href, event.clientX || r.left + r.width / 2, event.clientY || r.top + r.height / 2);
      }}
      {...rest}
    />
  );
}
