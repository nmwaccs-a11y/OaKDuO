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
| Front page scenes, in order | `components/Hero`, `Material`, `Services`, `Process`, `Work`, `Proof`, `Contact` |
| Studio work (concepts, later client projects) | `PIECES` in `components/Work.tsx`, pictures in `public/art/studio` |
| The parting-doors scene on every page | `components/Opening.tsx` |
| Pictures whose light follows the cursor | `components/Relight.tsx`, `lib/art.ts` |
| Smooth scroll and the doors between pages | `components/Motion.tsx` |
| Colours and type | `app/globals.css` |
| Logo geometry | `lib/mark.ts`, from the brand kit. Do not redraw it |
| Form delivery | `app/api/contact/route.ts` |

## The pictures

The sculptures are 3D renders of the logo and of one shape per service. The scenes are in `studio/`, see its README to render them again.

Each folder in `public/art` has a finished picture (`still.webp`) and the same picture lit by one lamp at a time (`l`, `t`, `r` and so on, `f` for the fill). `Relight` adds the lamps back together, brightest near the cursor. `-s` files are for small screens. `public/art/grow` holds the 72 frames of the logo assembling itself.

## Motion rules

- Everything opens from one place: the gap in the logo. Keep to that before adding a new effect.
- Every animation sits behind a media query in `lib/gsap.ts`. People who ask for less motion get a complete, still page.
- Pinned scenes need at least 540px of height, so a phone on its side gets the plain layout.
- Pin an inner element, never the section itself, so React can remove the section cleanly.
- Without JavaScript, all content is still readable.
- The numbers in `Proof` are read live from the visitor's own browser. Adding analytics, cookies or outside scripts will change them, so revisit that section if you do.

The official GSAP skills for Claude Code are in `.claude/skills` (MIT, see `LICENSE-gsap`). GSAP itself is free under its [standard licence](https://gsap.com/standard-license).
