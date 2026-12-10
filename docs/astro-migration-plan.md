# Migration plan: Next.js 16 → Astro 7

Status: draft, 2026-12-11. Nothing has been changed yet.

## 1. Goal

Move the portfolio from Next.js 16 (static export) to Astro 7. The whole site must function exactly the same under the new stack: same behaviour, motion, layout and content. It still deploys to `https://masalale.github.io/Portfolio/`. This is a port, not a redesign. No features are added or removed, and anything that would change what a visitor sees or feels is out of scope.

Owner requirements (non-negotiable):

- **Exact parity.** Every behaviour in §10 must match the Next build.
- **Lucide only.** Every icon comes from `lucide-react`. No inline SVGs, Simple Icons, or other icon sets.
- **Smooth scrolling must work.** Lenis must drive scrolling on every island, exactly as today (§5.2).
- **No reveal cleanup killing other triggers.** The scroll-reveal cleanup must never touch the reel's pin or any trigger it didn't create (§5.4).

Side benefits, none of which change behaviour:

- Less client JS: static sections ship as HTML and only the interactive parts hydrate.
- Real image optimisation. Today it is off (`images.unoptimized: true`).
- No Next-only workarounds: the `basePath` checks on `NODE_ENV`, font URLs listed twice in CSS, and the `AGENTS.md` that `next dev` writes again on every run.

The migration is done when:

1. Every item in the parity checklist (§10) passes on desktop (≥769px) and mobile.
2. The deployed site works under `/Portfolio/`, including the CV link, fonts, favicon and images.
3. The client JS total (gzip) is lower than the Next baseline taken in Phase 0.
4. `astro check` and `astro build` both pass with no errors.

## 2. Target versions (npm registry, 2026-12-11)

| Package | Now | Target | Note |
|---|---|---|---|
| `next` | 16.2.7 | removed | |
| `astro` | none | 7.5.0 | Vite 8 and the Rust compiler. Needs Node ≥22.23.4 (local is v26.13.0). |
| `@astrojs/react` | none | 7.1.10 | Peer `react` ^19 is fine. |
| `@astrojs/check` | none | 0.9.12 | Gives the `astro check` command. |
| `@tailwindcss/vite` | none | 4.3.5 | Replaces `@tailwindcss/postcss`. |
| `tailwindcss` | 4.1.17 | 4.3.x | |
| `react`, `react-dom` | 19.2.7 | 19.2.x | |
| `gsap` | 3.14.1 | 3.14.1 (pinned) | Latest is 3.15.1. Pinned so motion stays identical. Bump later as its own change. |
| `@gsap/react` | 2.1.2 | 2.1.2 (pinned) | |
| `lenis` | 1.3.15 | 1.3.15 (pinned) | Latest is 1.3.30. Pinned for identical scroll feel. |
| `lucide-react` | 0.556.0 | 0.556.0 (pinned) | 1.x removed `Github` and `Linkedin`, so upgrading would mean leaving Lucide. See §8. |

Removed in Astro 7 or behaving differently, and relevant here:

- `compressHTML` now defaults to `'jsx'`, which can drop whitespace between inline elements.
- The Rust compiler errors on unclosed tags and no longer fixes invalid nesting (for example a `<div>` inside a `<p>`).
- `src/fetch.ts` is a reserved filename. Don't create it.
- Markdown now uses Sätteri by default. This site has no Markdown, so it doesn't matter.

## 3. Current inventory

One route (`app/page.tsx`) and one layout. Every component except `Footer` and `SocialLink` is `"use client"`.

| File | Next-specific dependencies | Runtime needs |
|---|---|---|
| `app/layout.tsx` | `next/font/google` (Lora), `Metadata`, `NODE_ENV` basePath for the favicon | Wraps the page in `LenisProvider` and mounts `CursorBlob` |
| `app/page.tsx` | none | Composes the sections and passes `sectionColors` to `Navbar` |
| `components/providers/LenisProvider.tsx` | none | React context that shares one Lenis instance, driven by `gsap.ticker` |
| `components/layout/Navbar.tsx` | none | Scroll listener that sets the brand colour per section |
| `components/layout/Footer.tsx` | none | Static. Year comes from `new Date()`. |
| `components/sections/Hero.tsx` | none | `useLenis`, `HackerText`, `ScrollHint` |
| `components/sections/About.tsx` | `next/image`, static import of `profile.jpg` | `useScrollReveal`, an SVG filter that runs on `aboutPhotoCard.mouseenter`, an inline `<style>` |
| `components/sections/HorizontalWorkReel.tsx` (365 lines) | `next/image` ×2 | `useLenis`, GSAP pin/scrub timelines, `gsap.matchMedia`, opens `ProjectSlideshow` |
| `components/sections/Experience.tsx`, `Contact.tsx` | none | `useScrollReveal` only |
| `components/ui/ProjectSlideshow.tsx` (446 lines) | `next/image` ×5 | GSAP grow/shrink and wipe, `data-lenis-prevent`, `getIcon` |
| `components/ui/WorkCard.tsx` | `next/image` (`fill`, `priority`) | Click handler |
| `components/ui/CursorBlob.tsx` | none | Pointer, scroll and resize listeners. Queries `#home`, `#about` and `#about img`. |
| `components/ui/HackerText.tsx`, `ScrollHint.tsx`, `SocialLink.tsx` | none | |
| `data/projects.ts` | `StaticImageData`, 24 static imports from `@/public/...` | |
| `data/social.ts` | `NODE_ENV` basePath for the CV link | |
| `app/globals.css` (1004 lines) | `@font-face` with `/Portfolio/...` and `/...` both listed | Tailwind v4 `@theme` |
| `utils/getIcon.ts` | none | `import * as Icons from "lucide-react"`. This pulls **all of Lucide** into the client bundle (§8). |
| `hooks/useScrollReveal.ts` | none | Its cleanup runs `ScrollTrigger.getAll().forEach(kill)` and kills every trigger on the page, the reel's included (§5.4). |

## 4. Target structure

```
astro.config.mjs
tsconfig.json
src/
  layouts/Base.astro            ← app/layout.tsx
  pages/index.astro             ← app/page.tsx
  pages/404.astro               (new, optional: Next emitted 404.html)
  styles/global.css             ← app/globals.css
  lib/smooth-scroll.ts          ← LenisProvider (module singleton, §5.2)
  lib/reveal.ts                 ← useScrollReveal (vanilla, §5.4)
  lib/with-base.ts              (new, §6.3)
  components/
    layout/Navbar.astro         ← Navbar.tsx (Phase 5) — React island until then
    layout/Footer.astro         ← Footer.tsx
    sections/Hero.tsx           (island, client:load)
    sections/About.astro        ← About.tsx (Phase 5)
    sections/Experience.astro   ← Experience.tsx (Phase 5)
    sections/Contact.astro      ← Contact.tsx (Phase 5)
    sections/HorizontalWorkReel.tsx (island, client:load)
    ui/ProjectSlideshow.tsx, WorkCard.tsx, HackerText.tsx, ScrollHint.tsx, CursorBlob.tsx
    ui/SocialLink.astro         ← SocialLink.tsx
  data/projects.ts, experience.ts, social.ts
  assets/projects/*.png, assets/projects/gallery/*.jpg, assets/images/profile.jpg
  assets/fonts/*.woff2          (converted, §6.2)
public/
  Clarence_Chomba_CV.pdf, images/logo.webp
```

Path alias: `@/*` → `src/*`. Every import keeps the `@/` form, so moving files only changes the alias target.

## 5. Architecture decisions

### 5.1 Islands map

| Component | Phase 3 (parity) | Phase 5 (end state) | Why |
|---|---|---|---|
| `CursorBlob` | `client:load` | `client:load` | Runs on every frame and is visible right away |
| `Navbar` | `client:load` | `.astro` and a small `<script>` | Only a scroll listener and colour writes. It doesn't need React. |
| `Hero` | `client:load` | `client:load` | HackerText state and Lenis scroll-to |
| `About`, `Experience`, `Contact` | `client:load` | `.astro` and `lib/reveal.ts` | Static content plus a reveal tween |
| `HorizontalWorkReel` (with WorkCard and Slideshow) | `client:load` | `client:load` | Pins and inserts a pin spacer. Hydrating late (`client:visible`) would shift the layout under the user. |
| `Footer`, `SocialLink` | `.astro` | `.astro` | Static |

Phase 3 keeps everything React on purpose: if something breaks, the cause is the framework swap and nothing else. Phase 5 is where the JS savings come from.

### 5.2 Lenis without React context (hard requirement)

Smooth scrolling must behave exactly as today: same options (`duration: 1.2`, the same easing, `smoothWheel`, `touchMultiplier: 2`), driven by `gsap.ticker` with `lagSmoothing(0)`, and synced to ScrollTrigger.

Astro islands are separate React roots, so `LenisContext` can't be shared between `Hero`, `ScrollHint` and `HorizontalWorkReel`. Replace it with a module singleton:

```ts
// src/lib/smooth-scroll.ts
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let lenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ /* same options as LenisProvider */ });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
```

- `Base.astro` calls `getLenis()` from a `<script>`. Islands call `getLenis()` instead of `useLenis()`.
- Vite puts shared modules into one chunk, so the script and the islands get the same instance. **Check in Phase 4:** `window.__lenis = getLenis()` from the layout script must be `===` the instance the reel sees.
- Lenis then never gets destroyed. That's fine because the page never unmounts. Don't add `<ClientRouter />` (view transitions) without revisiting this.
- `getLenis()` never returns `null` in the browser, so callers don't wait on React state. This removes the window where `lenis` is `null` and the reel falls back to `window.scrollTo`.

Gate for Phase 4. All of these must pass before moving on:

1. `document.documentElement` has the `lenis` class and wheel scrolling is eased, not native.
2. The instance created by the layout script is `===` the one `Hero`, `ScrollHint` and `HorizontalWorkReel` get. Log both in dev and compare.
3. Exactly one Lenis instance exists. `gsap.ticker` has one Lenis tick callback.
4. The Hero Contact button and ScrollHint scroll through `lenis.scrollTo`.
5. Opening a project calls `lenis.stop()`. Closing calls `lenis.start()` and lands on the right card via `lenis.scrollTo(y, { immediate: true, force: true })`.
6. `data-lenis-prevent` areas (slideshow, project view) scroll natively inside while the page stays still.
7. Touch scroll on mobile feels the same as the reference recording.

### 5.3 GSAP / ScrollTrigger ordering

- Today every trigger is created in one React commit. With islands, each one hydrates on its own schedule.
- The reel's pin adds a spacer and shifts every trigger below it. Experience and Contact reveals created before the pin exists would measure the wrong start.
- Mitigations:
  - Set `refreshPriority: 1` on the reel's pin.
  - Call `ScrollTrigger.refresh()` once on `window` `load`, after fonts and images.
  - In Phase 5, create reveals from `lib/reveal.ts` after `document.fonts.ready`.
- Keep the existing rule from the reel code: later triggers anchor to `pin.start`, not to the section.

### 5.4 Scroll reveal (hard requirement)

`useScrollReveal`'s cleanup kills every ScrollTrigger on the page. That's harmless under Next today because nothing unmounts. Under islands, any reveal cleanup (React StrictMode's double effect in dev, or a re-run when `refs` changes) would kill the reel's pin and break My Work.

This is fixed **first**, in the first commit of Phase 3, before any island is mounted:

```ts
useEffect(() => {
  const ctx = gsap.context(() => {
    elements.forEach((el) => {
      gsap.set(el, { opacity: 0, y: 30 });
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.6, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 80%", toggleActions: "play none none none" },
      });
    });
  });
  return () => ctx.revert(); // only this hook's own tweens and triggers
}, [refs]);
```

- Animation values stay exactly the same. Only the cleanup scope changes.
- Also check the reel and slideshow effects: their cleanups must revert only their own `gsap.matchMedia()` / `gsap.context()`, never `ScrollTrigger.getAll()`.
- `grep -rn "getAll()" src/` must return nothing at the end of Phase 3.
- **Phase 5:** replace the hook with `lib/reveal.ts`. It runs once, never cleans up, and animates every `[data-reveal]` element with the same values.

Gate: in dev with StrictMode on, scroll to My Work and the pin, zoom and filmstrip run. `ScrollTrigger.getAll().length` matches the Next build's count.

## 6. Feature-by-feature port

### 6.1 Config

```js
// astro.config.mjs
import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://masalale.github.io",
  base: "/Portfolio",
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false }, // overlaps CursorBlob / reel UI
  fonts: [ /* §6.2 */ ],
});
```

- Output is static by default. No adapter is needed.
- **Dev change:** Astro applies `base` in dev too, so the dev URL becomes `http://localhost:4321/Portfolio/`. Next only used the base path in production.
- `compressHTML`: leave the default and check `About`'s `<h3>` text and `<br />` in the built HTML. Set `compressHTML: true` only if whitespace goes missing.
- `tsconfig.json`: `"extends": "astro/tsconfigs/strict"`, `"jsx": "react-jsx"`, `"jsxImportSource": "react"`, `"paths": { "@/*": ["./src/*"] }`. Drop the Next plugin and the `.next/types` includes.

### 6.2 Fonts

| Font | Now | Target |
|---|---|---|
| Lora (body) | `next/font/google`. Variable `--font-body-family` on `<html>`. | Fonts API: `fontProviders.google()`, `cssVariable: "--font-body-family"`, the same weights CSS uses. `<Font cssVariable="--font-body-family" preload />` in `Base.astro`. |
| Boliens (`.otf`) | `@font-face` in CSS that lists `/Portfolio/fonts/...` and `/fonts/...` | Convert to `.woff2` (`fonttools ttLib.woff2 compress`). Put it in `src/assets/fonts/` and load it with `fontProviders.local()`, `cssVariable: "--font-boliens"`. |
| CharimaShareneDemo (`.ttf`) | same as Boliens | same, `cssVariable: "--font-charima"` |

- Keep the CSS variable name `--font-body-family`. Then `@theme --font-body: var(--font-body-family), ...` stays unchanged.
- In `@theme`, point `--font-primary` and `--font-brand` at the new variables, then delete both `@font-face` blocks.
- Astro's docs show `.ttf` in local-provider examples but never `.otf`. Converting both to woff2 avoids that question and makes the files smaller.
- **Fallback:** if the Fonts API gives trouble, keep `@font-face` and import the font files from `src/assets` in CSS. Vite rewrites the URL and adds the base, so the double-URL hack still goes away.
- Keep the owner rule: the Lora variable sits on `<html>`. `<Font>` sets it on `:root`, which is the same element.

### 6.3 Base path and public files

- New `lib/with-base.ts`: `withBase("/Clarence_Chomba_CV.pdf")`. It joins `import.meta.env.BASE_URL` with the path and handles slashes whether or not `BASE_URL` ends in `/`.
- Use it in:
  - `data/social.ts` (CV link). This replaces the `NODE_ENV` check.
  - The `Base.astro` favicon (`/images/logo.webp`).
- Imported assets (`src/assets/...`) get the base automatically. They need no change.

### 6.4 Images

Next is set to `unoptimized: true` today, so every image ships as the original PNG or JPG (4.8 MB in `public/projects`). Astro can make WebP plus `srcset` at build time.

| Place | Now | Target |
|---|---|---|
| About profile | `next/image` 300×375, lazy | In Phase 3 (React island): `<img src={profile.src} width height loading="lazy">`. In Phase 5 (`About.astro`): `<Image src={profile} width={300} height={375} />` from `astro:assets`. |
| Reel hero (`first.image`, `fill`, `sizes="100vw"`, `priority`) | `next/image` | `<img>` with `src` and `srcSet` from a pre-computed prop (below). `loading="eager"`, `fetchpriority="high"`. |
| Reel thumbs (`sizes="64px"`) | `next/image` | `<img>` with the 128w variant, lazy |
| WorkCard (`fill`, `priority` for index < 3) | `next/image` | `<img>` with `srcSet`. Eager for i < 3, lazy for the rest. |
| Slideshow slides, thumbs, project hero, gallery, minimap | `next/image` ×5 | `<img>` with `srcSet`. Eager, because the overlay only mounts on click. |

How it works:

- `getImage()` only runs on the server and `<Image />` doesn't work inside React. So `index.astro` calls `getImage()` on each project image and gallery image in its frontmatter: WebP, widths `[128, 640, 1280, 1920]`.
- It passes plain `{ src, srcSet, width, height }` objects to `HorizontalWorkReel` as a prop. `data/projects.ts` keeps raw `ImageMetadata` (which replaces `StaticImageData`). A small `ResolvedProject` type carries the optimised URLs to the island.
- `fill` replacement: `next/image` `fill` added `position:absolute; inset:0; width:100%; height:100%` inline. Add these to `.work-card-img`, `.work-hero-img`, `.slideshow-img`, `.pv-hero-img` and the thumb `img` rules in `global.css`. Check each rule already sets `object-fit: cover`.
- Gallery images use `style={{ width: "100%", height: "auto" }}` with intrinsic size. Pass `width` and `height` through so the images reserve space.
- Island props are serialised into the HTML. Six projects and 18 gallery entries of URL strings come to a few KB, which is fine.

### 6.5 Metadata

`Base.astro` `<head>`:

- `<title>` and `<meta name="description">` with the same strings as `metadata` today.
- `<link rel="icon" href={withBase("/images/logo.webp")} type="image/webp">`
- `<meta name="viewport">` and `<meta charset>`. Next added these automatically.
- No new tags (`og:*`, sitemap). They would add something the Next site doesn't have.
- `src/pages/404.astro`: Next emits a `404.html` that GitHub Pages serves for unknown URLs. Recreate it with the same text ("404 | This page could not be found.") so unknown URLs behave the same.

### 6.6 Styling

- `app/globals.css` → `src/styles/global.css`, imported once in `Base.astro`. `@import "tailwindcss"` and `@theme` work unchanged with `@tailwindcss/vite`.
- Delete `postcss.config.mjs`, `autoprefixer` and `@tailwindcss/postcss`.
- `About`'s inline `<style>{...}</style>` (`.neon-card`, `.neon-img`, `@keyframes pulse`):
  - Phase 3: keep it as is.
  - Phase 5: move it into a `<style is:global>` in `About.astro`, or into `global.css`. It must stay global or unhashed, because `filter: url(#neon-glitch)` and the SVG `begin="aboutPhotoCard.mouseenter"` depend on the raw `id`s.
- Tailwind class scanning: v4 detects sources automatically. Add `@source "../components";` only if classes go missing in the build.

### 6.7 Component code changes (Phase 3)

- Delete every `"use client"` line. They do nothing in Astro.
- `next/image` → `<img>` per §6.4 (7 call sites).
- `useLenis()` → `getLenis()` in `Hero`, `ScrollHint`, `HorizontalWorkReel`. The `[lenis]` dependency arrays become `[]`.
- Delete `LenisProvider.tsx` and `components/providers/`.
- Remove the `typeof window` + `registerPlugin` blocks from the reel and the hook. `smooth-scroll.ts` registers once.
- `HackerText`: `NodeJS.Timeout` → `ReturnType<typeof setInterval>`, since `@types/node` no longer comes in through Next.
- `Footer`: the year is fixed at build time. That's fine because every push rebuilds.
- Barrel files (`components/*/index.ts`): keep them for TS imports. Import `.astro` files directly.

## 7. Tooling

- Scripts:
  - `"dev": "astro dev"`
  - `"build": "astro check && astro build"`
  - `"preview": "astro preview"`
  - `"lint": "eslint ."`
- ESLint: remove `eslint-config-next`. Use `typescript-eslint`, `eslint-plugin-react-hooks` (keeps the current hook rules) and `eslint-plugin-astro`. The registry lookup for `eslint-plugin-astro` returned bad data, so check its version when installing.
- Package manager: `bun.lock` and `package-lock.json` both exist, and `packageManager` says `npm@11.16.0`, while CI uses bun. Pick **bun**: delete `package-lock.json` and set `packageManager` to bun.
- Remove:
  - Packages: `next`, `eslint-config-next`, `babel-plugin-react-compiler` (installed, but its config line is commented out), `autoprefixer`, `@tailwindcss/postcss`.
  - Files and folders: `next.config.ts`, `next-env.d.ts`, `postcss.config.mjs`, `AGENTS.md`, `.next/`, `out/`, `tsconfig.tsbuildinfo`.
- `.gitignore`: add `dist/` and `.astro/`. Remove `.next/` and `out/`.
- `misc/reference.mp4` stays where it is. It's outside `public/`, so it never ships.

## 8. Icons: Lucide only

Every icon on the site comes from `lucide-react`. No inline SVGs, no Simple Icons, no other icon library.

- **Version:** stay on `lucide-react` 0.556.0. Version 1.x (latest 1.89.0) removed `Github` and `Linkedin`, which `data/social.ts` and `ProjectSlideshow` use. Upgrading would force non-Lucide brand icons, so it's off the table.
- **Bundle fix:** `utils/getIcon.ts` does `import * as Icons` and looks icons up by string, so tree-shaking can't work and the whole Lucide set ships in the slideshow chunk. Replace it with an explicit map of the Lucide icons the data uses: `Atom, Code, Database, FileCode, FileJson, FlaskConical, Layers, Move, Palette, Rocket, Server, Wind, Zap`, with `Code` as the fallback. The same icons render, just from named imports.
- In `.astro` files (Phase 5), render Lucide icons through the same `lucide-react` components. `SocialLink.astro` renders the `LucideIcon` component from `data/social.ts` server-side, so the icon ships as HTML and needs no JS.

## 9. Phases

| # | Phase | Work | Done when |
|---|---|---|---|
| 0 | Prep | Commit the current uncommitted work (ProjectSlideshow, gallery, reel, CaseStudyModal removal). Tag `pre-astro`. Run `bun run build` and record the gzip total of `out/_next/static/**/*.js`. Screen-record the full scroll at 1440×900 and 390×844 as the reference. Create the branch `astro-migration`. | Clean tree, tag pushed, baseline numbers in the PR description |
| 1 | Scaffold | Install the packages from §2. Add `astro.config.mjs`, `tsconfig.json` and `src/pages/index.astro` with "hello". Move `components/`, `data/`, `hooks/`, `utils/` into `src/`. Move images into `src/assets/`. Delete the Next files (§7). | `bun dev` serves `/Portfolio/`, `astro build` emits `dist/index.html` |
| 2 | Shell | `Base.astro` (head, favicon, `<Font>`), `global.css`, `with-base.ts`, font conversion, `Footer.astro`. | Blank page shows the right fonts and colours. Favicon loads under the base. |
| 3 | Parity port | First commit: `useScrollReveal` scoped with `gsap.context` (§5.4). Then every component mounted in `index.astro` as `client:load` islands. `next/image` → `<img>`. Lucide `getIcon` map. | §5.4 gate passes, `grep "getAll()"` is empty, the whole site renders |
| 4 | Lenis singleton | `smooth-scroll.ts`, remove the context, `refreshPriority`, `load` refresh. | All seven §5.2 gate checks pass, then every item in §10 passes |
| 5 | De-React static parts | `Navbar`, `About`, `Experience`, `Contact`, `SocialLink` → `.astro`. Add `reveal.ts`. Move the About styles. | §10 passes again. JS total is below the baseline. |
| 6 | Images | `getImage()` pipeline in `index.astro`, `ResolvedProject` prop, `srcSet` on every `<img>`. | No original PNG or JPG requested on page load. LCP image is WebP. |
| 7 | Tooling and docs | ESLint, `astro check` in build, `.gitignore`, rewrite the README (stack, dev URL with `/Portfolio/`, deploy). | `bun run lint` and `bun run build` are clean |
| 8 | Deploy | Update `deploy.yml` (§11). Push the branch and run `workflow_dispatch` against it, or merge to `main`. | Live site passes §10 |

Phases 3 and 4 can ship as one commit. Each later phase gets its own commit so any one can be reverted.

## 10. Parity checklist

Check on desktop (≥769px) and mobile, in Chromium and Firefox.

**Global**
- [ ] Lenis smooth scroll works with wheel and touch. Native scrolling is not active.
- [ ] CursorBlob follows the pointer and changes over `#home` and over the `#about` image as it does today.
- [ ] Fonts: Boliens (titles), Charima (brand), Lora (body). No FOUT worse than today.
- [ ] Favicon and `<title>` are correct.

**Navbar**
- [ ] The brand colour switches per section (burgundy/gold order from `sectionColors`), with no text shadow on `#home`.

**Hero**
- [ ] HackerText mirror animation on hover.
- [ ] The Contact button and ScrollHint scroll smoothly through Lenis to `#contact` and `#about`.

**About**
- [ ] Title and grid reveal at `top 80%`.
- [ ] Neon glitch: the SVG turbulence and displacement fire on `#aboutPhotoCard` mouseenter, and the pulse keyframes run.

**My Work** (rules from the owner's reel design)
- [ ] Big centred "My Work" on cream as the opening screen. It shrinks away on scroll.
- [ ] The first project's image grows from the centre (clip-path inset). The hero UI fades in.
- [ ] The hero title holds, then the image shrinks into card 1 while the other cards grow out of the thumbnail strip.
- [ ] The filmstrip travels sideways and the `n — 6` counter updates. Its colour goes white → #333.
- [ ] Card click → slideshow grows from the card's rect. Wipe between projects, thumbnail strip, counter.
- [ ] "All work" closes it: the slide shrinks back into the card, and the page scrolls to that card and resumes Lenis.
- [ ] Title → project view: image left, info right, gallery column, screenshot minimap. Internal scroll works (`data-lenis-prevent`).
- [ ] Body scroll is locked while the overlay is open and restored on close.
- [ ] Mobile layout (<769px): no pin, the mobile captions show.
- [ ] Resize across 769px rebuilds the `gsap.matchMedia` branches cleanly.

**Experience and Contact**
- [ ] Title reveals. Contact links: Mail, LinkedIn, GitHub, and the CV PDF opens under `/Portfolio/`.

**Footer**
- [ ] Year and name are correct.

**Build**
- [ ] No console errors. No hydration mismatch warnings.
- [ ] Lighthouse performance is equal to or better than the baseline.

## 11. Deploy

Two ways to update `.github/workflows/deploy.yml`:

- **A (smallest diff):** keep the current bun steps and change the upload `path: ./out` → `./dist`.
- **B (Astro's documented setup):**
  - `actions/checkout@v7`
  - `withastro/action@v6` (detects bun from `bun.lock`)
  - `actions/deploy-pages@v5`

Recommended: **B**. It handles the Node version (needs ≥22.23.4) and caching. Pages source is already "GitHub Actions", so no repo settings change.

## 12. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Islands hydrate out of order, so ScrollTrigger starts are wrong | Reel pin or reveals misfire | §5.3: `refreshPriority`, refresh on `load`, check against the reference recording |
| Two Lenis instances (shared-chunk assumption fails) | Double scrolling, broken reel scroll restore | Phase 4 identity check. Fallback: put the instance on `window.__lenis` in the layout script and read it from islands. |
| `fill` CSS replacement misses a rule | Images collapse or overflow | Grep every `fill` site (7). Compare visually against the reference recording. |
| `compressHTML: 'jsx'` eats inline whitespace | Words run together | Read the built HTML for `About` and `Experience`. Set `compressHTML: true` if needed. |
| Rust compiler rejects invalid nesting | Build fails | Fix the markup. Check `<button>` > `<span>` in WorkCard (valid). |
| Fonts API with local fonts | Fonts missing | Convert to woff2 first. Fallback: `@font-face` with `src/assets` imports (§6.2). |
| Dev URL now needs `/Portfolio/` | Confusion | Document it in the README |
| Reveal cleanup kills the reel's pin | My Work breaks | §5.4 fix lands before any island. `grep "getAll()"` check. StrictMode gate. |
| Smooth scrolling breaks or doubles | Site feels different | §5.2 gate, all seven checks, before Phase 5 |
| Library version drift | Subtle motion or scroll differences | `gsap`, `lenis` and `lucide-react` pinned to current versions |

## 13. Decisions

Settled:

1. **Icons:** Lucide only, `lucide-react` pinned at 0.556.0 (§8).
2. **Scope:** exact functional parity. No new features, tags or visual changes.
3. **Package manager:** bun (matches CI).
4. **Deploy workflow:** `withastro/action` (§11B). Deploy plumbing only, no effect on the site.

Phases 5 (static sections → `.astro`) and 6 (WebP and `srcset`) stay in the plan. They change how the site is built and delivered, not how it behaves. Each one must pass the full §10 checklist again. If either one causes a difference that can't be fixed, revert that phase and ship without it.

## 14. Estimate

| Phase | Effort |
|---|---|
| 0–2 | ~1.5 h |
| 3–4 | ~3 h, most of it checking the reel and slideshow |
| 5 | ~1.5 h |
| 6 | ~1.5 h |
| 7–8 | ~1 h |
| **Total** | **~8–9 h**, or about 5 h if stopping after Phase 4 |
