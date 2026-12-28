"use client";

import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Growth rings centred on the logo, on its own 30-unit spacing, bending round the pointer.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 centre, pointer;
uniform float height, unit, time;
out vec4 colour;
float hash(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 v){
  vec2 i = floor(v), f = fract(v); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, height - gl_FragCoord.y);
  vec2 v = (px - centre) / unit;
  vec2 m = (px - pointer) / unit;
  float d = length(v);
  d += (noise(v * .014 + time * .06) - .5) * 26. + (noise(v * .05 - time * .04) - .5) * 7.;
  d -= 26. * exp(-dot(m, m) / 1500.);
  float x = (max(d, 0.) + 6.) / 30.;
  float f = fract(x), w = fwidth(x) * .8;
  float ring = smoothstep(.18 - w, .18 + w, f) - smoothstep(.82 - w, .82 + w, f);
  float n = floor(x);
  vec3 catkin = vec3(.851, .910, .357), shade = vec3(.765, .827, .282), acorn = vec3(.898, .541, .298);
  vec3 band = mod(n, 3.) == 1. ? acorn : shade;
  colour = vec4(mix(catkin, band, ring), 1.);
}`;

export type RingFieldState = {
  active: boolean;
  /** Pointer and logo centre in CSS pixels from the canvas corner; unit = pixels per logo unit. */
  x: number;
  y: number;
  cx: number;
  cy: number;
  unit: number;
};

/** Draws only while `state.active`. Without WebGL 2 the flat Catkin behind it shows instead. */
export function RingField({ state, className }: { state: React.RefObject<RingFieldState>; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { centre: u("centre"), pointer: u("pointer"), height: u("height"), unit: u("unit"), time: u("time") };

    let ratio = 1;
    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let frame = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const s = state.current;
      if (!s.active) return;
      gl.uniform2f(uniforms.centre, s.cx * ratio, s.cy * ratio);
      gl.uniform2f(uniforms.pointer, s.x * ratio, s.y * ratio);
      gl.uniform1f(uniforms.height, canvas.height);
      gl.uniform1f(uniforms.unit, s.unit * ratio);
      gl.uniform1f(uniforms.time, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [state]);

  return <canvas ref={ref} className={className} />;
}
