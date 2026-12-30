"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase);

/** The house curves: a heavy door closing, and a heavy thing coming to rest. */
CustomEase.create("door", "0.76,0,0.18,1");
CustomEase.create("rest", "0.16,1,0.3,1");

/** Every animation lives behind one of these, so "reduce motion" gets a still page. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
/** Pinned scenes need height, and more of it on a phone, where words and picture share a column. */
export const TALL = `(min-width: 860px) and (min-height: 540px) and ${MOTION}, (min-height: 620px) and ${MOTION}`;
export const DESKTOP = `(min-width: 900px) and (min-height: 540px) and ${MOTION}`;
/** Where words and picture share a column. */
export const NARROW = "(max-width: 859px)";
/** A finger instead of a mouse. */
export const TOUCH = `(hover: none) and (pointer: coarse) and ${MOTION}`;
export const POINTER = `(hover: hover) and (pointer: fine) and ${MOTION}`;

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };
