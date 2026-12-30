"use client";

import { useEffect, useRef, useState } from "react";
import { createAcorn, type Report } from "@/lib/acorn";
import { gsap, MOTION } from "@/lib/gsap";
import styles from "./AcornRun.module.css";

/** Plays itself until someone presses Play. */
export function AcornRun() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const game = useRef<ReturnType<typeof createAcorn> | null>(null);
  const wake = useRef<() => void>(() => {});
  const [state, setState] = useState<Report>({ mode: "demo", leaves: 0, best: 0 });

  useEffect(() => {
    const el = canvas.current!;
    const g = (game.current = createAcorn(el, setState));
    const motion = window.matchMedia(MOTION);
    let seen = false;
    let on = false;
    const tick = (_: number, delta: number) => {
      g.step(delta / 1000);
      g.draw();
    };
    // With less motion asked for, nothing moves until Play is pressed.
    const run = (wake.current = () => {
      const want = seen && !document.hidden && (motion.matches || g.mode !== "demo");
      if (want === on) return;
      on = want;
      if (on) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.max(1, Math.round(el.clientWidth * dpr));
      el.height = Math.max(1, Math.round(el.clientHeight * dpr));
      g.draw();
    };
    const sized = new ResizeObserver(size);
    sized.observe(el);
    const onScreen = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) g.stop();
      run();
    });
    onScreen.observe(el);
    const release = () => g.release();
    document.addEventListener("visibilitychange", run);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      seen = false;
      run();
      sized.disconnect();
      onScreen.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  // The keyboard follows the game: to the jump pad while playing, back to the button when it ends.
  const last = useRef(state.mode);
  useEffect(() => {
    if (last.current === state.mode) return;
    if (state.mode === "play") pad.current?.focus({ preventScroll: true });
    else if (state.mode === "over" && document.activeElement === document.body) again.current?.focus({ preventScroll: true });
    last.current = state.mode;
  }, [state.mode]);

  const start = () => {
    game.current?.start();
    wake.current();
  };
  const playing = state.mode === "play";
  const keys = (e: React.KeyboardEvent, down: boolean) => {
    if (e.key !== " " && e.key !== "ArrowUp" && e.key !== "Enter") return;
    if (!playing) return;
    e.preventDefault();
    if (!down) game.current?.release();
    else if (!e.repeat) game.current?.press();
  };

  return (
    <div ref={box} className={styles.game} data-alone="" data-mode={state.mode}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="A small acorn runs across hills made of tree rings, jumping over rolling logs and catching oak leaves"
      />
      <button
        ref={pad}
        type="button"
        className={styles.pad}
        tabIndex={playing ? 0 : -1}
        aria-hidden={!playing}
        aria-label="Jump"
        onPointerDown={() => game.current?.press()}
        onKeyDown={(e) => keys(e, true)}
        onKeyUp={(e) => keys(e, false)}
      />
      <p className={styles.score} role="status">
        {state.mode !== "demo" && `${state.leaves} ${state.leaves === 1 ? "leaf" : "leaves"}`}
      </p>
      {!playing && (
        <div className={styles.ask}>
          {state.mode === "over" && <p>Best so far: {state.best}</p>}
          <button ref={again} type="button" onClick={start}>
            {state.mode === "over" ? "Play again" : "Play"}
          </button>
          <small>Tap or press space to jump. Hold to go higher.</small>
        </div>
      )}
    </div>
  );
}
