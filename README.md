# Portfolio

Personal portfolio built with Astro 7, React islands, TypeScript, and Tailwind CSS.

## Quick Start

```bash
bun install
bun dev
```

Open http://localhost:4321/Portfolio/

## Tech Stack

- Astro 7 + React islands + TypeScript
- Tailwind CSS v4 (Vite plugin)
- GSAP + Lenis (animations & smooth scroll)
- Lucide React (icons)

## Structure

- `src/pages/` - routes
- `src/layouts/` - page layout
- `src/components/` - layout, sections, UI components
- `src/data/` - content (projects, experience, social)
- `src/lib/` - scroll-reveal, smooth scroll, image helpers
- `src/styles/` - global styles
- `src/assets/` - images processed by Astro
- `src/utils/` - shared utilities
- `public/` - static files copied as-is

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site with
`withastro/action` and publishes `dist/` to GitHub Pages under the `/Portfolio` base path.

To check the production build locally:

```bash
bun run build
bun run preview
```

`bun run build` runs `astro check` and then `astro build`.
