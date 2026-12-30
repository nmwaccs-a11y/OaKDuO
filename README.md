# OaKDuO website

The main website of OaKDuO Technologies. Next.js (App Router), TypeScript, CSS Modules, GSAP and Lenis.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Before pushing, run `npm run lint`, `npm run typecheck` and `npm run build`.

## Before launch

1. **Company details:** fill in `lib/site.ts` (email, phone, address, social links). Anything left empty stays off the site.
2. **Contact form:** set `CONTACT_WEBHOOK_URL` where the site is hosted. It takes any address that accepts a JSON POST, such as a Slack incoming webhook, Zapier, Make or n8n. Until it is set, the form tells visitors their message was not sent.
3. **Web address:** set `NEXT_PUBLIC_SITE_URL` to the real domain, for search engines and link previews.

The contact form has a hidden trap field for simple bots, but no rate limit. Turn one on at your host, or put the site behind one, if spam arrives.

See `.env.example` for both settings.

## Where things are

| What | Where |
| --- | --- |
| Company details | `lib/site.ts` |
| Service pages: all wording | `lib/services.ts` |
| Front page scenes, in order | `components/Hero`, `Services`, `Process`, `Work`, `Proof`, `Contact` |
| Studio work (later client projects) | `PIECES` in `components/Work.tsx` |
| The working ERP screen, the game | `components/Ledger.tsx`, `components/AcornRun.tsx` and `lib/acorn.ts` |
| The opening scene on every page | `components/Opening.tsx` |
| The growth rings | `components/Rings.tsx`, `lib/rings.ts`, colours in `lib/looks.ts` |
| Smooth scroll and the colour that carries one page into the next | `components/Motion.tsx` |
| Colours and type | `app/globals.css` |
| Logo geometry | `lib/mark.ts`, from the brand kit. Do not redraw it |
| Form delivery | `app/api/contact/route.ts` |

## The growth rings

There are no pictures on the site. One small WebGL drawing (`lib/rings.ts`) grows rings out of the logo and the service icons: outlines on the left of the seam, solid colour on the right, as in the logo. They bend around the pointer like wood around a knot.

- Where a shape sits comes from CSS: `--x`, `--y` and `--size` on the rings.
- `--ledge: 1` ends the solid side above the words, for narrow screens.
- `data-words` marks text the lines should fade behind.
- Browsers that can't draw them get the stills in `public/rings`.

If the logo or an icon changes, run `node studio/rings/fields.mjs`, then `node studio/rings/stills.mjs`. Both need Playwright with Chromium. The second also makes the share picture.

## What follows the pointer and the scroll

One idea runs through all of it: the pointer is a knot in the wood.

| Effect | Where |
| --- | --- |
| The logo's halves travel beside a mouse and part to hold links; service links turn them into that service's icon | `components/Pointer.tsx`, `components/IconHalf.tsx` |
| Big headings show their grain around the pointer. Add `data-grain` to any large text on a light ground; a section can set `--grain-line`, `--grain-one` and `--grain-two` | `components/Pointer.tsx`, end of `app/globals.css` |
| Buttons fill with rings from where the pointer came in | `components/Button.module.css` |
| Dividing lines open around the pointer | `components/GrainRule.tsx` |
| Pointing at a service name lets it sprout inside the one on screen | `components/Services.tsx` |
| The footer name shows rings inside its letters | `components/Footer.tsx` |
| A click or tap on the rings sends a ripple out | `components/Rings.tsx`, `lib/rings.ts` |
| A slice of oak rolls under the studio work | `components/Work.tsx` |

## On a phone

- The rings fill the screen as they do on a computer. `--ledge: 1` (in `components/Rings.module.css`) ends the solid side above the words, so only fine lines run behind them.
- A finger is the knot: rings, large headings, buttons and the footer name answer to touch. Headings also show their grain once as they arrive (`lib/grain.ts`).
- Services change with a sideways swipe or a tap on a name; the studio work is a row to swipe through, with the oak slice rolling under it.
- Full-screen scenes are `100svh + var(--bar)` tall. `--bar` is what the screen gains when the address bar slides away: pictures fill it, words stay above it.

## Motion rules

- An effect may stop only its own animation. `overwrite: true` on an element that something else also moves freezes it half way.
- Everything grows in rings from a middle: pictures, scene changes and page changes. Keep to that before adding a new effect.
- Every animation sits behind a media query in `lib/gsap.ts`. People who ask for less motion get a complete, still page.
- Pinned scenes need at least 540px of height (620px on a phone), so a phone on its side gets the plain layout.
- Pin an inner element, never the section itself, so React can remove the section cleanly.
- Without JavaScript, all content is still readable.
- The numbers in `Proof` are read live from the visitor's own browser. Adding analytics, cookies or outside scripts will change them, so revisit that section if you do.

The official GSAP skills for Claude Code are in `.claude/skills` (MIT, see `LICENSE-gsap`). GSAP itself is free under its [standard licence](https://gsap.com/standard-license).
