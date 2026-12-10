# Portfolio

Personal portfolio built with Next.js 16, TypeScript, and Tailwind CSS.

## Quick Start

```bash
bun install
bun dev
```

Open http://localhost:3000

## Tech Stack

- Next.js 16 + TypeScript
- Tailwind CSS v4
- GSAP + Lenis (animations & smooth scroll)
- Lucide React (icons)

## Structure

- `app/` - pages and global styles
- `components/` - layout, sections, UI components
- `data/` - content (projects, experience, social)
- `hooks/` - scroll-reveal animation
- `utils/` - shared utilities

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds a static
export (`out/`) and publishes it to GitHub Pages under the `/Portfolio` base path.

To check the production build locally:

```bash
bun run build
```
