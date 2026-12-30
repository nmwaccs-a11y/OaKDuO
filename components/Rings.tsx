"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { gsap, MOTION, POINTER, TOUCH } from "@/lib/gsap";
import { LOOKS, type LookName } from "@/lib/looks";
import { createRings, loadFields, SHAPES, type Look, type Renderer, type RingState, type Shape } from "@/lib/rings";
import styles from "./Rings.module.css";

/** Where the layout puts something, whatever is moving it on screen right now. */
function place(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y };
}

/** What a scene may change while it plays. Everything runs from 0 to 1 except zoom. */
export type RingsHandle = {
  from: Shape;
  to: Shape;
  a: Look;
  b: Look;
  turn: number;
  flood: number;
  floodColor: string;
  /** Share of the full growth; 1 fills the picture. */
  grown: number;
  zoom: number;
  /** Measure again after the layout around the picture has changed. */
  measure: () => void;
};

/**
 * The growth rings behind a scene. Fills its parent.
 * Where the shape sits comes from CSS: --x and --y place its middle, --size is half its width.
 * With --ledge: 1 the solid side stops above the words, and only fine lines run on behind them.
 */
export function Rings({
  shape,
  look,
  alt,
  words,
  handle,
  className = "",
}: {
  shape: Shape;
  look: LookName;
  alt?: string;
  /** Selector, inside the same section, for the text the lines should make room for. */
  words?: string;
  handle?: Ref<RingsHandle>;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const probe = useRef<HTMLElement>(null);
  const live = useRef<RingsHandle>({
    from: shape,
    to: shape,
    a: LOOKS[look],
    b: LOOKS[look],
    turn: 0,
    flood: 0,
    floodColor: LOOKS[look].core,
    grown: 1,
    zoom: 1,
    measure: () => {},
  });
  useImperativeHandle(handle, () => live.current, []);

  useEffect(() => {
    const box = root.current!;
    const paper = canvas.current!;
    const still = !window.matchMedia(MOTION).matches;
    const pointer = window.matchMedia(POINTER).matches;
    const touch = window.matchMedia(TOUCH).matches;
    let renderer: Renderer | null = null;
    let dead = false;
    let seen = false;
    let ticking = false;
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let ledge = 0;
    const base = { x: 0, y: 0, size: 1 };
    const intro = { value: still ? 1 : 0 };
    const knot = { x: 0, y: 0, value: 0 };
    const tap = { x: 0, y: 0, run: 0, value: 0 };
    const quiet: RingState["quiet"] = [-9e4, -9e4, -8e4, -8e4];

    // The drift's own time, so stopping and starting never makes it jump.
    let clock = 2;
    const draw = () => {
      if (!renderer || !width) return;
      const s = live.current;
      const size = base.size * s.zoom;
      const far = Math.hypot(Math.max(base.x, width - base.x), Math.max(base.y, height - base.y)) / size + 0.4;
      renderer.draw({
        from: s.from,
        to: s.to,
        a: s.a,
        b: s.b,
        turn: s.turn,
        x: base.x,
        y: base.y,
        size,
        // From just the shape to everything.
        reach: 0.004 + intro.value * s.grown * far,
        ledge: ledge && quiet[3] > 0 ? quiet[1] - 22 : 1e5,
        flood: s.flood <= 0 ? -9 : -0.42 + (far + 0.42) * s.flood,
        floodColor: s.floodColor,
        knotX: knot.x,
        knotY: knot.y,
        knot: knot.value,
        tapX: tap.x,
        tapY: tap.y,
        tapRun: tap.run,
        tap: tap.value,
        gap: Math.max(3, size * 0.055),
        time: clock,
        quiet,
      });
    };

    const measure = () => {
      const r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      width = r.width;
      height = r.height;
      const p = probe.current!;
      base.x = p.offsetLeft;
      base.y = p.offsetTop;
      base.size = Math.max(20, p.offsetWidth);
      ledge = parseFloat(getComputedStyle(box).getPropertyValue("--ledge")) || 0;
      const text = words ? box.closest("section, a")?.querySelectorAll<HTMLElement>(words) : null;
      if (text?.length) {
        quiet[0] = quiet[1] = 1e5;
        quiet[2] = quiet[3] = -1e5;
        const from = place(box);
        text.forEach((el) => {
          const to = place(el);
          const x = to.x - from.x;
          const y = to.y - from.y;
          quiet[0] = Math.min(quiet[0], x);
          quiet[1] = Math.min(quiet[1], y);
          quiet[2] = Math.max(quiet[2], x + el.offsetWidth);
          quiet[3] = Math.max(quiet[3], y + el.offsetHeight);
        });
      }
      renderer?.resize(width, height, ratio);
      draw();
    };
    live.current.measure = measure;

    // Scrolling and the pointer get every frame; the slow drift alone gets every other one.
    // A device that can't keep up gets fewer pixels, then no drift.
    let slow = 0;
    let tired = false;
    let seenLast = 0;
    let drew = false;
    let last = 0;
    const tick = () => {
      const time = performance.now();
      const delta = time - last;
      last = time;
      if (!tired) clock += Math.min(delta, 100) / 1000;
      // Only the frame after a drawing says what the drawing cost.
      if (drew) slow = delta > 26 && delta < 1000 ? slow + (delta > 60 ? 4 : 1) : Math.max(0, slow - 1);
      if (slow > 20) {
        slow = 0;
        if (ratio > 1) {
          ratio = Math.max(1, ratio - 0.5);
          renderer?.resize(width, height, ratio);
          // A canvas is empty once resized, so fill it in the same frame.
          draw();
        } else tired = true;
      }
      const s = live.current;
      const now = s.turn * 7 + s.flood * 11 + s.grown * 13 + s.zoom * 17 + intro.value * 19 + knot.x + knot.y * 1.3 + knot.value * 23 + tap.run * 37 + SHAPES.indexOf(s.from) * 29;
      const moved = Math.abs(now - seenLast) > 1e-4;
      seenLast = now;
      drew = moved || (!tired && !drew);
      if (drew) draw();
    };
    const run = () => {
      const on = seen && !!renderer && !still && !document.hidden;
      if (on === ticking) return;
      ticking = on;
      last = performance.now();
      drew = false;
      if (on) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    };

    const start = async () => {
      try {
        const fields = await loadFields();
        if (dead) return;
        renderer = createRings(paper, fields);
      } catch {
        renderer = null;
      }
      if (!renderer) {
        box.dataset.flat = "true";
        return;
      }
      measure();
      delete box.dataset.flat;
      box.dataset.ready = "true";
      if (!still) gsap.to(intro, { value: 1, duration: 2.6, ease: "power3.out" });
      run();
    };

    // Phones take the drawing away when memory runs short: show the still, and draw again when they give it back.
    const lost = (e: Event) => {
      e.preventDefault();
      renderer = null;
      run();
      delete box.dataset.ready;
      box.dataset.flat = "true";
    };
    paper.addEventListener("webglcontextlost", lost);
    paper.addEventListener("webglcontextrestored", start);

    let started = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          start();
        }
      },
      { rootMargin: "60%" },
    );
    const onScreen = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      run();
    });
    near.observe(box);
    onScreen.observe(box);
    const sized = new ResizeObserver(measure);
    sized.observe(box);
    document.fonts?.ready.then(() => !dead && measure());
    document.addEventListener("visibilitychange", run);

    const section = box.closest<HTMLElement>("section, a");
    const to = pointer || touch
      ? {
          x: gsap.quickTo(knot, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(knot, "y", { duration: 0.9, ease: "power3" }),
          value: gsap.quickTo(knot, "value", { duration: 1.1, ease: "power2" }),
        }
      : null;
    const move = (e: { clientX: number; clientY: number }) => {
      const r = box.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (knot.value < 0.02) {
        to!.x(x, x);
        to!.y(y, y);
      } else {
        to!.x(x);
        to!.y(y);
      }
      to!.value(1);
    };
    const leave = () => to!.value(0);
    // A finger keeps its knot while it scrolls; pointer events stop there, touch events don't.
    const finger = (e: TouchEvent) => move(e.touches[0]);
    if (touch) {
      section?.addEventListener("touchstart", finger, { passive: true });
      section?.addEventListener("touchmove", finger, { passive: true });
      section?.addEventListener("touchend", leave);
      section?.addEventListener("touchcancel", leave);
    } else if (pointer) {
      section?.addEventListener("pointermove", move, { passive: true });
      section?.addEventListener("pointerleave", leave);
    }

    // Tap the wood anywhere, finger or mouse, and a ripple runs out through the rings.
    const knock = (e: MouseEvent) => {
      if (!e.clientX && !e.clientY) return;
      const r = box.getBoundingClientRect();
      tap.x = e.clientX - r.left;
      tap.y = e.clientY - r.top;
      gsap.fromTo(tap, { run: 0, value: 0.34 }, { run: Math.hypot(width, height) / base.size, value: 0, duration: 2.1, ease: "power1.out", overwrite: true });
    };
    if (!still) section?.addEventListener("click", knock);

    return () => {
      dead = true;
      seen = false;
      run();
      gsap.killTweensOf([intro, knot, tap]);
      paper.removeEventListener("webglcontextlost", lost);
      paper.removeEventListener("webglcontextrestored", start);
      near.disconnect();
      onScreen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", run);
      section?.removeEventListener("touchstart", finger);
      section?.removeEventListener("touchmove", finger);
      section?.removeEventListener("touchend", leave);
      section?.removeEventListener("touchcancel", leave);
      section?.removeEventListener("pointermove", move);
      section?.removeEventListener("pointerleave", leave);
      section?.removeEventListener("click", knock);
      renderer?.destroy();
    };
  }, [words]);

  return (
    <div
      ref={root}
      className={`${styles.rings} ${className}`}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      style={{ "--still": `url(/rings/${shape}-${look}.webp)`, "--ground": LOOKS[look].ground } as React.CSSProperties}
    >
      <i ref={probe} />
      <canvas ref={canvas} />
    </div>
  );
}
