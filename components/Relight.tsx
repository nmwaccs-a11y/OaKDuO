"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/gsap";
import { art, type ArtName } from "@/lib/art";
import styles from "./Relight.module.css";

const VERTEX = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Each texture is the same photograph lit by one lamp. Light adds up, so the scene can be
// lit again by mixing them, with more of whichever lamp the pointer is closest to.
const fragment = (count: number) => `#version 300 es
precision highp float;
uniform sampler2D fill, lamp[${count}];
uniform vec2 at[${count}], light, size, offset, scale;
uniform float split, seam, power, aspect;
out vec4 colour;
float hash(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 decode(vec4 t){ vec3 c = pow(t.rgb, vec3(2.2)) * .985; return c / (1. - c); }
vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (px - offset) / scale;
  uv.x += uv.x < seam ? split : -split;
  vec2 edge = clamp(uv, 0., 1.);
  vec3 sum = decode(texture(fill, edge)) * .75;
  float w[${count}]; float total = 0.;
  for (int i = 0; i < ${count}; i++) {
    vec2 d = (light - at[i]) * vec2(aspect, 1.);
    w[i] = .1 + exp(-dot(d, d) * 2.1); total += w[i];
  }
  ${Array.from({ length: count }, (_, i) => `sum += decode(texture(lamp[${i}], edge)) * w[${i}] * (${(count * 0.42).toFixed(2)} / total);`).join("\n  ")}
  vec2 d = (uv - light) * vec2(aspect, 1.);
  sum *= mix(.62, 1.3, exp(-dot(d, d) * 1.9)) * power;
  vec3 c = film(sum);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  colour = vec4(c + (hash(gl_FragCoord.xy) - .5) / 160., 1.);
}`;

/**
 * A studio photograph whose light follows the pointer. The plain picture is always there:
 * it is what loads first, and all that people without WebGL or with reduced motion need.
 */
export function Relight({
  name,
  alt,
  priority = false,
  split: parted,
  onSeam,
  className = "",
}: {
  name: ArtName;
  alt: string;
  priority?: boolean;
  /** How far each half has slid from the seam, in CSS pixels. */
  split?: React.RefObject<number>;
  /** Called with where the seam falls, in CSS pixels from the left of the box. Keep it stable. */
  onSeam?: (x: number) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const info = art[name];

  useEffect(() => {
    const canvas = ref.current!;
    const host = box.current!;
    const picture = host.querySelector("img")!;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let offset = [0, 0];
    let scale = [1, 1];

    const measure = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const k = Math.max(width / info.width, height / info.height);
      scale = [info.width * k, info.height * k];
      const [px, py] = getComputedStyle(picture).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      offset = [(width - scale[0]) * px, (height - scale[1]) * py];
      onSeam?.(offset[0] + info.seam * scale[0]);
    };
    measure();

    if (!window.matchMedia(MOTION).matches) {
      const still = new ResizeObserver(measure);
      still.observe(host);
      return () => still.disconnect();
    }

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    let frame = 0;
    let dead = false;
    let ready = false;
    let visible = true;
    const clean: (() => void)[] = [];

    const observer = new ResizeObserver(() => {
      measure();
      ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl?.viewport(0, 0, canvas.width, canvas.height);
      dirty = true;
    });
    let dirty = true;
    observer.observe(host);
    clean.push(() => observer.disconnect());

    if (gl) {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
      };
      const program = gl.createProgram()!;
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment(info.lights.length)));
      gl.linkProgram(program);
      const works = gl.getProgramParameter(program, gl.LINK_STATUS);
      if (works) {
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(p);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        const u = (key: string) => gl.getUniformLocation(program, key);
        const at = {
          light: u("light"),
          size: u("size"),
          offset: u("offset"),
          scale: u("scale"),
          split: u("split"),
          seam: u("seam"),
          power: u("power"),
        };
        gl.uniform1f(u("aspect"), info.width / info.height);
        gl.uniform1i(u("fill"), 0);
        gl.uniform1iv(u("lamp"), info.lights.map((_, i) => i + 1));
        gl.uniform2fv(u("at"), info.lights.flatMap((l) => [l.x, l.y]));

        const large = width * Math.min(window.devicePixelRatio || 1, 2) > 1100;
        const load = async (id: string, unit: number) => {
          const response = await fetch(`/art/${name}/${id}${large ? "" : "-s"}.webp`);
          if (!response.ok) throw new Error(`${name}/${id}: ${response.status}`);
          const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none" });
          if (dead) return bitmap.close();
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
          for (const [key, value] of [
            [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
            [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
            [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          ])
            gl.texParameteri(gl.TEXTURE_2D, key, value);
          bitmap.close();
        };

        // The lamp's own position trails the pointer; with no pointer it drifts by itself.
        const lamp = { x: 0.16, y: 0.2 };
        const goal = { x: 0.62, y: 0.12 };
        let touched = 0;
        let since = 0;
        let last = 0;
        let split = -1;
        let tick = 0;
        let waited = 0;
        let judged = 0;
        const move = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const home = host.getBoundingClientRect();
          goal.x = (e.clientX - home.left - offset[0]) / scale[0];
          goal.y = (e.clientY - home.top - offset[1]) / scale[1];
          touched = performance.now();
        };
        window.addEventListener("pointermove", move, { passive: true });
        clean.push(() => window.removeEventListener("pointermove", move));
        const seen = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        seen.observe(host);
        clean.push(() => seen.disconnect());

        const draw = (now: number) => {
          frame = requestAnimationFrame(draw);
          if (!ready || !visible) return;
          if (!since) since = now;
          // A device that cannot keep up gets the plain picture back, rather than a slow page.
          if (tick && now - tick < 1000 && judged < 30) {
            waited += now - tick;
            judged++;
            if (waited > 1350) {
              cancelAnimationFrame(frame);
              delete canvas.dataset.ready;
              return;
            }
          }
          tick = now;
          const drifting = !touched || now - touched > 6000;
          // Drifting is slow enough for half the frames, which spares a phone's battery.
          if (drifting && !dirty && split === (parted?.current ?? 0) && now - last < 30) return;
          const step = Math.min(50, now - last);
          last = now;
          if (drifting) {
            const t = (now - since) / 1000;
            goal.x = info.seam + Math.sin(t * 0.34 + 0.2) * 0.34;
            goal.y = 0.32 + Math.sin(t * 0.23 + 1.1) * 0.3;
          }
          const ease = 1 - Math.exp(-step / 420);
          const dx = (goal.x - lamp.x) * ease;
          const dy = (goal.y - lamp.y) * ease;
          lamp.x += dx;
          lamp.y += dy;
          const wanted = parted?.current ?? 0;
          const still = Math.abs(dx) + Math.abs(dy) < 0.00002 && split === wanted;
          if (still && !dirty) return;
          dirty = false;
          split = wanted;
          gl.uniform2f(at.light, lamp.x, lamp.y);
          gl.uniform2f(at.size, canvas.width, canvas.height);
          gl.uniform2f(at.offset, offset[0] * ratio, offset[1] * ratio);
          gl.uniform2f(at.scale, scale[0] * ratio, scale[1] * ratio);
          gl.uniform1f(at.split, wanted / scale[0]);
          gl.uniform1f(at.seam, info.seam);
          gl.uniform1f(at.power, 1);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };

        const start = () =>
          Promise.all([load("f", 0), ...info.lights.map((l, i) => load(l.id, i + 1))])
            .then(() => {
              if (dead) return;
              ready = true;
              canvas.dataset.ready = "true";
              frame = requestAnimationFrame(draw);
            })
            .catch(() => {
              // The plain picture is already on screen.
            });
        // After the page itself has finished arriving.
        if (document.readyState === "complete") start();
        else {
          window.addEventListener("load", start, { once: true });
          clean.push(() => window.removeEventListener("load", start));
        }
      }
    }
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      clean.forEach((f) => f());
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [info, name, onSeam, parted]);

  return (
    <div ref={box} className={`${styles.box} ${className}`}>
      <Image
        src={`/art/${name}/still.webp`}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 859px) 230vw, 100vw"
        quality={82}
        className={styles.fit}
      />
      <canvas ref={ref} key={name} aria-hidden="true" className={styles.light} />
    </div>
  );
}
