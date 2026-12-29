import type { Look } from "./rings";

const canopy = "#0e2a22";
const acorn = "#e58a4c";
const catkin = "#d9e85b";
const leaf = "#1b5a43";
const sapwood = "#f3f5ec";
const lichen = "#cdd5c8";

/** Five ways to lay out the brand colours. Nothing here that isn't in the brand guide. */
export const LOOKS = {
  sapwood: { ground: sapwood, line: canopy, core: acorn, bands: [sapwood, canopy, sapwood, acorn, sapwood, catkin, canopy, sapwood] },
  acorn: { ground: acorn, line: canopy, core: sapwood, bands: [acorn, canopy, acorn, sapwood, acorn, catkin, canopy, acorn] },
  catkin: { ground: catkin, line: canopy, core: canopy, bands: [catkin, acorn, catkin, canopy, sapwood, catkin, acorn, catkin] },
  lichen: { ground: lichen, line: canopy, core: acorn, bands: [lichen, canopy, sapwood, lichen, acorn, lichen, canopy, catkin] },
  canopy: { ground: canopy, line: catkin, core: catkin, bands: [canopy, acorn, canopy, sapwood, canopy, leaf, catkin, canopy] },
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;

/** Text colour that reads on a brand colour. */
export const inkOn = (colour: string) => (colour === canopy || colour === leaf ? sapwood : canopy);
