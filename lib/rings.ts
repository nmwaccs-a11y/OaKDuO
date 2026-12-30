/**
 * Growth rings, drawn live. Every picture on the site comes from here: a shape from the brand kit,
 * and rings growing out of it. Left of the seam they are outlines, right of it they are solid, like the logo.
 * No scene, no lights and no pictures to download: one flat field, small enough to load before the words are read.
 */
export const SHAPES = ["mark", "software", "erp", "websites", "mobile", "games", "solve"] as const;
export type Shape = (typeof SHAPES)[number];

export type Look = {
  /** The page behind the rings. */
  ground: string;
  /** Lines on the open side. */
  line: string;
  /** The shape itself on the solid side. */
  core: string;
  /** Ring colours from the inside out; repeats. */
  bands: [string, string, string, string, string, string, string, string];
};

export type RingState = {
  /** The shape and colours shown, and the ones growing out from the middle to replace them. */
  from: Shape;
  to: Shape;
  a: Look;
  b: Look;
  /** How far the new one has grown, 0 to 1. */
  turn: number;
  /** Middle of the shape in CSS pixels, and half its width. */
  x: number;
  y: number;
  size: number;
  /** How far the rings have grown, in shape widths. */
  reach: number;
  /** A flat colour growing out of the shape until it covers everything. */
  flood: number;
  floodColor: string;
  /** The pointer, as a knot in the wood. */
  knotX: number;
  knotY: number;
  knot: number;
  /** A tap on the wood: where, how far its ripple has run in shape widths, and how strong it still is. */
  tapX: number;
  tapY: number;
  tapRun: number;
  tap: number;
  /** Gap at the seam in CSS pixels. */
  gap: number;
  time: number;
  /** On a narrow screen the solid side ends here, in CSS pixels from the top; only lines run on behind the words. */
  ledge: number;
  /** Where the words are: left, top, right, bottom. Lines fade behind them. */
  quiet: [number, number, number, number];
};

const SIZE = 192;
const HALF = SIZE / 2;
const LAYERS = SHAPES.length * 2;
const LIMIT = 1.6;

let loading: Promise<Float32Array> | null = null;
/** All shapes, unpacked once for every canvas on the site. */
export function loadFields() {
  loading ??= (async () => {
    const response = await fetch("/rings/fields.gz");
    if (!response.ok || !response.body) throw new Error("rings");
    // Some servers unpack .gz files on the way; look at the first bytes rather than guess.
    const raw = new Uint8Array(await response.arrayBuffer());
    const packed = raw[0] === 0x1f && raw[1] === 0x8b;
    const bytes = packed
      ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
      : raw;
    const all = new Float32Array(HALF * SIZE * LAYERS);
    let n = 0;
    for (let s = 0; s < LAYERS; s++) {
      const start = s * HALF * SIZE;
      const at = (x: number, y: number) => (x < 0 || y < 0 ? 0 : all[start + y * HALF + x]);
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < HALF; x++) {
          let d = bytes[n++];
          if (!x || !y) d = ((d | (bytes[n++] << 8)) << 16) >> 16;
          else d = (d << 24) >> 24;
          all[start + y * HALF + x] = d + at(x - 1, y) + at(x, y - 1) - at(x - 1, y - 1);
        }
    }
    for (let i = 0; i < all.length; i++) all[i] /= 1024;
    return all;
  })();
  loading.catch(() => (loading = null));
  return loading;
}

const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray fields;
uniform vec2 centre, knotAt, tapAt;
uniform float height, size, dpr, reach, ledge, flood, knot, gap, time, turn, reachFar, tapRun, tap;
uniform vec2 layer;
uniform vec3 floodColor;
uniform vec4 quiet; // left, top, right, bottom of the words
uniform vec3 A[11], B[11]; // ground, line, core, eight bands
out vec4 colour;

float shape(vec2 p, float l){
  float r = length(p), k = min(1., 1.52 / max(r, .001));
  vec2 q = p * k / ${LIMIT.toFixed(1)};
  // Each half is stored from the seam outwards: even layers are the outlines, odd ones the solid side.
  return texture(fields, vec3(abs(q.x), q.y * .5 + .5, l * 2. + step(0., p.x))).r + r * (1. - k);
}
// Trees never grow evenly: a slow drift, stronger further out.
float grain(vec2 p){
  return sin(p.x * 1.3 + sin(p.y * 1.1 + time * .21) * 1.4) * .5 + sin(p.y * 1.7 - p.x * .6 + time * .16) * .5;
}
// Lines inside a shape only where it is round enough to hold them: the logo and the bulb.
float hollow(float l, vec2 p){
  p = abs(p);
  if (l < .5 || l > 5.5) return 1.;
  if (l > 2.5 && l < 3.5) return 1. - step(p.x, .8) * step(p.y, .64);
  if (l > 3.5 && l < 4.5) return 1. - step(p.x, .53) * step(p.y, .85);
  return step(l > 4.5 ? .7 : .66, length(p));
}
vec3 paint(vec3 C[11], float d, float t, float e, float side, float px, float calm, float hollow){
  // Solid side
  float i = floor(t), f = t - i;
  int n = int(mod(i, 8.)), m = int(mod(i - 1., 8.));
  vec3 inner = i < 1. ? C[2] : C[3 + m];
  vec3 s = mix(inner, C[3 + n], clamp(f / e, 0., 1.));
  s = mix(C[2], s, smoothstep(-px, 0., d));
  // Open side: the outline itself, then lines, finer as they go out
  float w = mix(2.2, 1.2, clamp(t / 9., 0., 1.)) * dpr;
  float near = abs(t - floor(t + .5)) / e;
  float line = (1. - smoothstep(w * .5 - .5, w * .5 + .5, near)) * step(.5, t) * calm * hollow;
  vec3 o = mix(C[0], C[1], max(smoothstep(px, 0., d), line));
  vec3 c = mix(o, s, side);
  return mix(c, C[0], smoothstep(reach - px, reach, d));
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, height - gl_FragCoord.y);
  vec2 p = (frag - centre) / size;
  float r = length(p), px = 1. / size;
  // The new shape grows from the middle and pushes the old one out.
  float front = turn * reachFar;
  float m = turn <= 0. ? 0. : turn >= 1. ? 1. : 1. - smoothstep(front - .9, front, r);
  float d = mix(shape(p, layer.x), shape(p, layer.y), m);
  float g = grain(p);
  d += g * .075 * smoothstep(.02, 1.4, d);
  // The shape itself never moves: whatever passes through starts beyond its edge.
  float free = smoothstep(.02, .7, d);
  float w = (length(frag - tapAt) / size - tapRun) / .34;
  d -= tap * exp(-w * w) * free;
  // Rings close around the pointer as they do around a knot.
  float k = length(frag - knotAt) / size + mix(reachFar + 1.5, .42, knot);
  float h = max(1.1 - abs(d - k), 0.) / 1.1;
  d = min(d, k) - h * h * .275;
  float t = d * 5.2;
  t += .2 * sin(t * 1.7 + .6) + .09 * sin(t * 4.1);
  float e = max(fwidth(t), 1e-5);
  float side = clamp((frag.x - centre.x) / 1. + .5, 0., 1.);
  side *= max(clamp(ledge - frag.y + .5, 0., 1.), smoothstep(px, 0., d));
  float cut = m > 0. && m < 1. ? clamp((m - .5) / max(fwidth(m), 1e-5) + .5, 0., 1.) : m;
  // Lines thin out behind words, so the words stay easy to read.
  vec2 out2 = max(max(quiet.xy - frag, frag - quiet.zw), 0.);
  float calm = mix(.13, 1., smoothstep(0., 90. * dpr, length(out2)));
  vec3 c = mix(paint(A, d, t, e, side, px, calm, hollow(layer.x, p)), paint(B, d, t, e, side, px, calm, hollow(layer.y, p)), cut);
  float seam = 1. - smoothstep(gap * .5 - .5, gap * .5 + .5, abs(frag.x - centre.x));
  c = mix(c, mix(A[0], B[0], cut), seam * step(d, reach));
  c = mix(c, floodColor, 1. - smoothstep(flood - px, flood, d));
  colour = vec4(c, 1);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const cache = new Map<Look, Float32Array>();
const flat = (look: Look) => {
  let out = cache.get(look);
  if (!out) cache.set(look, (out = new Float32Array([look.ground, look.line, look.core, ...look.bands].flatMap(rgb))));
  return out;
};

export type Renderer = { draw: (s: RingState) => void; resize: (w: number, h: number, dpr: number) => void; destroy: () => void };

export function createRings(canvas: HTMLCanvasElement, fields: Float32Array): Renderer | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.error(gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, HALF, SIZE, LAYERS, 0, gl.RED, gl.FLOAT, fields);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);

  const at = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!at.has(name)) at.set(name, gl.getUniformLocation(program, name));
    return at.get(name)!;
  };
  let ratio = 1;
  return {
    resize(w, h, dpr) {
      ratio = dpr;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(s) {
      const far = Math.hypot(Math.max(s.x * ratio, canvas.width - s.x * ratio), Math.max(s.y * ratio, canvas.height - s.y * ratio));
      gl.uniform2f(u("centre"), Math.round(s.x * ratio), s.y * ratio);
      gl.uniform2f(u("knotAt"), s.knotX * ratio, s.knotY * ratio);
      gl.uniform2f(u("layer"), SHAPES.indexOf(s.from), SHAPES.indexOf(s.to));
      gl.uniform1f(u("height"), canvas.height);
      gl.uniform1f(u("size"), s.size * ratio);
      gl.uniform1f(u("dpr"), ratio);
      gl.uniform1f(u("reach"), s.reach);
      gl.uniform1f(u("reachFar"), far / (s.size * ratio) + 0.95);
      gl.uniform1f(u("ledge"), s.ledge * ratio);
      gl.uniform1f(u("flood"), s.flood);
      gl.uniform1f(u("knot"), s.knot);
      gl.uniform2f(u("tapAt"), s.tapX * ratio, s.tapY * ratio);
      gl.uniform1f(u("tapRun"), s.tapRun);
      gl.uniform1f(u("tap"), s.tap);
      gl.uniform1f(u("gap"), s.gap * ratio);
      gl.uniform1f(u("time"), s.time);
      gl.uniform1f(u("turn"), s.turn);
      gl.uniform4f(u("quiet"), s.quiet[0] * ratio, s.quiet[1] * ratio, s.quiet[2] * ratio, s.quiet[3] * ratio);
      gl.uniform3fv(u("floodColor"), rgb(s.floodColor));
      gl.uniform3fv(u("A[0]"), flat(s.a));
      gl.uniform3fv(u("B[0]"), flat(s.b));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
