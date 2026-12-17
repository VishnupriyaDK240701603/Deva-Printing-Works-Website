# Deva Printing Works Website

Interactive, scroll-driven 3D website for **Deva Printing Works** in Gummidipoondi, Tamil Nadu — showcasing 25+ years of custom and commercial printing services.

**Live Site:** https://deva-printing-works-website.vercel.app/

## Tech Stack

- **Bundler:** Vite `8.4.3` (ESM, Node `>= 20.19.0`)
- **3D Engine:** Three.js `0.187.0` (procedural geometry, `CanvasTexture`, `ACESFilmicToneMapping`)
- **Animation:** GSAP `3.15.1` + `ScrollTrigger` (single master scroll-scrubbed timeline)
- **Smooth Scrolling:** Lenis `1.3.30` (synced to GSAP ticker, respects `prefers-reduced-motion`)
- **Hosting:** Vercel (`vercel.json` with immutable asset caching & security headers)

## Project Structure

```text
├── index.html          # Semantic HTML, meta tags, OpenGraph, JSON-LD schemas
├── package.json        # Dependencies and Vite scripts
├── vercel.json         # Vercel build & HTTP cache/security headers
├── public/             # Favicons, robots.txt, sitemap.xml, llms.txt, AI discovery JSONs
└── src/
    ├── main.js         # Renderer, scenes, GSAP timeline, Lenis sync, WhatsApp quote form
    ├── style.css       # Royal Midnight theme, responsive layout, reduced-motion styles
    └── scenes/         # studio.js, paperRoll.js, paperSheet.js, press.js, products.js
```

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

*(On Windows PowerShell if script execution policy blocks `npm.ps1`, use `npm.cmd run build`.)*
