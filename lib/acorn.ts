/**
 * Worlds with deep roots: a one-button game. An acorn runs, logs roll in, leaves are worth catching.
 * Everything is flat shapes in the brand colours, drawn on a plain canvas. Heights are out of 600.
 */
const C = { canopy: "#0e2a22", acorn: "#e58a4c", catkin: "#d9e85b", leaf: "#1b5a43", sapwood: "#f3f5ec", lichen: "#cdd5c8", bark: "#9a4516" };
const TALL = 600;
const FLOOR = 492;
const HERO = 27;

export type Mode = "demo" | "play" | "over";
export type Report = { mode: Mode; leaves: number; best: number };

type Log = { x: number; r: number };
type Leaf = { x: number; y: number; got: number };

export function createAcorn(canvas: HTMLCanvasElement, tell: (r: Report) => void) {
  const g = canvas.getContext("2d")!;
  let wide = 960;
  let mode: Mode = "demo";
  let leaves = 0;
  let best = 0;
  let far = 0;
  let speed = 300;
  let y = FLOOR - HERO;
  let vy = 0;
  let held = false;
  let gap = 420;
  let fall = 0;
  let logs: Log[] = [];
  let catches: Leaf[] = [];
  let seed = 7;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const reset = () => {
    logs = [];
    catches = [];
    leaves = 0;
    speed = 300;
    y = FLOOR - HERO;
    vy = 0;
    gap = 520;
    fall = 0;
  };
  const report = () => tell({ mode, leaves, best });
  const grounded = () => y >= FLOOR - HERO - 0.5;
  const jump = () => {
    if (grounded()) vy = -900;
  };

  const heroX = () => Math.max(110, wide * 0.2);

  const step = (dt: number) => {
    if (mode === "over") {
      fall += dt;
      vy += 2500 * dt;
      y += vy * dt;
      return;
    }
    speed = Math.min(560, speed + dt * 5);
    far += speed * dt;
    gap -= speed * dt;
    if (gap <= 0) {
      const r = 27 + chance() * 15;
      logs.push({ x: wide + 90, r });
      const n = 1 + Math.floor(chance() * 3);
      const high = chance() > 0.45;
      for (let i = 0; i < n; i++)
        catches.push({ x: wide + 90 + (high ? 0 : 230) + (i - (n - 1) / 2) * 52, y: high ? 300 - Math.abs(i - (n - 1) / 2) * -16 : 430, got: 0 });
      gap = speed * (1.15 + chance() * 0.75);
    }
    const x = heroX();
    for (const o of logs) o.x -= (speed + 40) * dt;
    for (const o of catches) {
      o.x -= speed * dt;
      if (o.got) o.got += dt;
      else if (Math.hypot(o.x - x, o.y - y) < HERO + 24) {
        o.got = 0.001;
        leaves++;
        if (mode === "play") report();
      }
    }
    logs = logs.filter((o) => o.x > -80);
    catches = catches.filter((o) => o.x > -60 && o.got < 0.4);

    const next = logs.find((o) => o.x + o.r > x);
    if (mode === "demo" && next && next.x - x < speed * 0.31 + next.r && next.x > x) jump();
    // Holding on jumps higher.
    vy += (vy < 0 && (held || mode === "demo") ? 2150 : 3300) * dt;
    y = Math.min(FLOOR - HERO, y + vy * dt);
    if (grounded()) vy = Math.min(vy, 0);

    if (mode === "play" && logs.some((o) => Math.hypot(o.x - x, FLOOR - o.r - y) < o.r + HERO - 9)) {
      mode = "over";
      vy = -760;
      best = Math.max(best, leaves);
      report();
    }
  };

  const disc = (x: number, yy: number, r: number, colours: string[], width: number) => {
    for (let i = 0; r - i * width > 0; i++) {
      g.fillStyle = colours[i % colours.length];
      g.beginPath();
      g.arc(x, yy, r - i * width, 0, 7);
      g.fill();
    }
  };
  /** Hills are slices of trunk, half buried. Repeats over `span`. */
  const hills = (rate: number, span: number, list: [number, number, string[], number][]) => {
    const shift = -((far * rate) % span);
    for (let o = shift - span; o < wide + span; o += span) for (const [x, r, colours, w] of list) disc(o + x, FLOOR + 6, r, colours, w);
  };
  const leaf = (x: number, yy: number, s: number, turn: number) => {
    g.save();
    g.translate(x, yy);
    g.rotate(turn);
    g.scale(s, s);
    g.fillStyle = C.catkin;
    g.strokeStyle = C.canopy;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(0, 21);
    g.bezierCurveTo(-13, 17, -8, 9, -12, 5);
    g.bezierCurveTo(-23, -1, -13, -9, -9, -9);
    g.bezierCurveTo(-13, -21, 0, -25, 0, -25);
    g.bezierCurveTo(0, -25, 13, -21, 9, -9);
    g.bezierCurveTo(13, -9, 23, -1, 12, 5);
    g.bezierCurveTo(8, 9, 13, 17, 0, 21);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(0, 29);
    g.stroke();
    g.restore();
  };
  const hero = (x: number, yy: number) => {
    const run = far / 26;
    const up = !grounded();
    g.save();
    g.translate(x, yy + (up || mode === "over" ? 0 : -Math.abs(Math.sin(run)) * 5));
    g.rotate(mode === "over" ? fall * 5 : up ? vy / 3800 : Math.sin(run) * 0.05);
    g.strokeStyle = C.canopy;
    g.lineWidth = 6;
    g.lineCap = "round";
    for (const side of [0, Math.PI]) {
      const swing = up ? (side ? 0.8 : -0.5) : Math.sin(run + side);
      g.beginPath();
      g.moveTo(side ? 6 : -6, 16);
      g.lineTo((side ? 6 : -6) + swing * 13, 29 - Math.max(0, Math.cos(run + side)) * (up ? 0 : 7));
      g.stroke();
    }
    g.fillStyle = C.acorn;
    g.beginPath();
    g.moveTo(-23, -5);
    g.bezierCurveTo(-23, 16, -9, 24, 0, 28);
    g.bezierCurveTo(9, 24, 23, 16, 23, -5);
    g.fill();
    g.fillStyle = C.bark;
    g.beginPath();
    g.moveTo(-28, -4);
    g.bezierCurveTo(-28, -27, -12, -31, 0, -31);
    g.bezierCurveTo(12, -31, 28, -27, 28, -4);
    g.quadraticCurveTo(28, 1, 22, 1);
    g.lineTo(-22, 1);
    g.quadraticCurveTo(-28, 1, -28, -4);
    g.fill();
    g.strokeStyle = C.bark;
    g.beginPath();
    g.moveTo(0, -30);
    g.quadraticCurveTo(1, -38, 7, -40);
    g.stroke();
    g.fillStyle = C.canopy;
    for (const ex of [3, 14]) {
      g.beginPath();
      g.arc(ex, 9, 2.8, 0, 7);
      g.fill();
    }
    g.lineWidth = 2.6;
    g.strokeStyle = C.canopy;
    g.beginPath();
    if (mode === "over") g.arc(8.5, 20, 3.5, Math.PI, 0);
    else g.arc(8.5, 14, 4, 0.2, Math.PI - 0.2);
    g.stroke();
    g.restore();
  };

  const draw = () => {
    const k = canvas.height / TALL;
    wide = canvas.width / k;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = C.lichen;
    g.fillRect(0, 0, wide, TALL);
    disc(wide * 0.76 - ((far * 0.012) % 60), 168, 96, [C.sapwood, C.lichen], 15);
    hills(0.09, 1300, [
      [160, 270, [C.sapwood, C.lichen], 26],
      [760, 340, [C.sapwood, C.lichen], 26],
    ]);
    hills(0.24, 1180, [
      [420, 230, [C.leaf, C.canopy, C.leaf, C.catkin], 24],
      [930, 150, [C.acorn, C.sapwood, C.acorn, C.canopy], 21],
    ]);
    hills(0.46, 960, [
      [120, 118, [C.canopy, C.catkin, C.canopy, C.acorn], 19],
      [640, 82, [C.acorn, C.canopy, C.acorn], 17],
    ]);
    g.fillStyle = C.canopy;
    g.fillRect(0, FLOOR, wide, TALL - FLOOR);
    // Roots: the grain under the ground
    g.strokeStyle = C.leaf;
    g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      for (let x = -20; x <= wide + 20; x += 20) {
        const w = x + far;
        g.lineTo(x, FLOOR + 22 + i * 24 + Math.sin(w / 170 + i * 0.7) * 7 + Math.sin(w / 61 + i) * 3);
      }
      g.stroke();
    }
    for (const o of catches) leaf(o.x, o.y - o.got * 160, Math.max(0, 1 - o.got * 2.4), Math.sin(far / 90 + o.x / 80) * 0.3);
    for (const o of logs) {
      g.save();
      g.translate(o.x, FLOOR - o.r);
      g.rotate(-(far + o.x * 0.02) / o.r / 4);
      disc(0, 0, o.r, [C.bark, C.acorn, C.sapwood, C.acorn], o.r / 4.2);
      g.fillStyle = C.bark;
      g.fillRect(o.r * 0.35, -2, o.r * 0.6, 4);
      g.restore();
    }
    hero(heroX(), y);
  };

  // A first scene worth looking at, before anything moves.
  far = 460;
  logs = [{ x: 560, r: 38 }];
  catches = [-1, 0, 1].map((i) => ({ x: 560 + i * 52, y: 300 + Math.abs(i) * 18, got: 0 }));

  return {
    step: (dt: number) => {
      for (let left = Math.min(dt, 0.05); left > 0; left -= 1 / 120) step(Math.min(left, 1 / 120));
    },
    draw,
    start() {
      reset();
      mode = "play";
      report();
    },
    stop() {
      if (mode !== "demo") {
        reset();
        mode = "demo";
        report();
      }
    },
    press() {
      held = true;
      if (mode === "play") jump();
    },
    release() {
      held = false;
    },
    get mode() {
      return mode;
    },
  };
}
