"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

/** Every animation lives behind one of these, so "reduce motion" gets a still page. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
/** Pinned scenes need height; a phone on its side gets the plain layout. */
export const TALL = `(min-height: 540px) and ${MOTION}`;
export const DESKTOP = `(min-width: 900px) and ${TALL}`;
export const POINTER = `(hover: hover) and (pointer: fine) and ${MOTION}`;

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };
