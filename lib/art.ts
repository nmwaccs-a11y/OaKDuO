import type { Tone } from "./services";

export type ArtName = "hero" | "software" | "erp" | "websites" | "mobile" | "games" | "solve";

export type Art = {
  width: number;
  height: number;
  /** Where the gap between the two halves falls, as a fraction of the picture's width. */
  seam: number;
  /** One picture per studio light, and where that light stands in the frame. `fill` is always on. */
  lights: { id: string; x: number; y: number }[];
};

const SERVICE_LIGHTS = [
  { id: "l", x: 0.02, y: 0.4 },
  { id: "t", x: 0.6, y: -0.05 },
  { id: "r", x: 1.02, y: 0.42 },
];
const service: Art = { width: 1920, height: 1200, seam: 0.62, lights: SERVICE_LIGHTS };

export const art: Record<ArtName, Art> = {
  hero: {
    width: 2400,
    height: 1350,
    seam: 0.64,
    lights: [
      { id: "l", x: 0.05, y: 0.42 },
      { id: "tl", x: 0.36, y: -0.02 },
      { id: "tr", x: 0.82, y: -0.02 },
      { id: "r", x: 1.02, y: 0.45 },
      { id: "b", x: 0.6, y: 1.05 },
    ],
  },
  software: service,
  erp: service,
  websites: service,
  mobile: service,
  games: service,
  solve: service,
};

/** Page colours that match each sculpture's wall. */
export const TONES: Record<Tone, { ground: string; text: string; light: boolean }> = {
  canopy: { ground: "#0e2a22", text: "var(--sapwood)", light: false },
  leaf: { ground: "#123c2f", text: "var(--sapwood)", light: false },
  night: { ground: "#0a1f19", text: "var(--sapwood)", light: false },
  bark: { ground: "#46200f", text: "var(--sapwood)", light: false },
  ivory: { ground: "#dedbcb", text: "var(--canopy)", light: true },
};
