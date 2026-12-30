import { gsap } from "./gsap";

/** The lines of a heading that has been split, or the heading itself. */
export const linesOf = (el: HTMLElement) => {
  const lines = [...el.querySelectorAll<HTMLElement>(".line")];
  return lines.length ? lines : [el];
};

/**
 * The grain that is playing on a heading. Starting another stops only this one. Never use `overwrite: true` here:
 * the same letters may still be sliding into place, and that would freeze them half way.
 */
const playing = new WeakMap<HTMLElement, gsap.core.Animation>();
const play = <T extends gsap.core.Animation>(el: HTMLElement, next: T) => {
  playing.get(el)?.kill();
  playing.set(el, next);
  return next;
};

/** How far the grain reaches in letters of this size. */
const reachIn = (el: HTMLElement) => Math.max(90, parseFloat(getComputedStyle(el).fontSize) * 1.25);

/** Rings open inside the letters. Styles are at the end of globals.css. */
export function openGrain(el: HTMLElement) {
  const lines = linesOf(el);
  lines.forEach((line) => (line.dataset.grainOn = ""));
  return play(el, gsap.to(lines, { "--gr": `${reachIn(el)}px`, duration: 1.1, ease: "rest" }));
}

/** Puts their middle at a point on the screen. */
export function placeGrain(el: HTMLElement, x: number, y: number) {
  for (const line of linesOf(el)) {
    const r = line.getBoundingClientRect();
    line.style.setProperty("--gx", `${gsap.utils.clamp(0, r.width, x - r.left)}px`);
    line.style.setProperty("--gy", `${y - r.top}px`);
  }
}

export function closeGrain(el: HTMLElement) {
  const lines = linesOf(el);
  return play(
    el,
    gsap.to(lines, {
      "--gr": "0px",
      duration: 0.7,
      ease: "power3.inOut",
      onComplete: () => lines.forEach((line) => delete line.dataset.grainOn),
    }),
  );
}

/** Without a mouse nobody hovers, so the grain passes through the words once by itself. */
export function sweepGrain(el: HTMLElement, delay: number) {
  const lines = linesOf(el);
  const tl = play(el, gsap.timeline({ delay, onStart: () => lines.forEach((line) => (line.dataset.grainOn = "")) }));
  const wide = Math.max(...lines.map((line) => line.offsetWidth));
  const reach = reachIn(el);
  const high = lines.length > 1 ? lines[0].offsetHeight : 0;
  lines.forEach((line, i) => tl.set(line, { "--gy": `${line.offsetHeight / 2 + ((lines.length - 1) / 2 - i) * high}px` }, 0));
  return tl
    .fromTo(lines, { "--gx": "0px" }, { "--gx": `${wide}px`, duration: 2.2, ease: "sine.inOut" }, 0)
    .fromTo(lines, { "--gr": "0px" }, { "--gr": `${reach}px`, duration: 0.8, ease: "power2.out" }, 0)
    .to(lines, { "--gr": "0px", duration: 0.8, ease: "power2.in" }, 1.4)
    .call(() => lines.forEach((line) => delete line.dataset.grainOn));
}
