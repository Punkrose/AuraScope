# AuraScope

**Read your aura in 3 seconds. Share the card.**

A viral-ready, zero-backend aura reader. Drop a name and a vibe, get back an aura archetype, palette, energy reading, and a share-ready card. Same input always returns the same aura — fully deterministic, fully client-side.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-orange.svg)
![Static](https://img.shields.io/badge/runtime-100%25%20client--side-purple.svg)

## Features

- 24 hand-tuned aura archetypes (Solar Flare, Midnight Velvet, Cyber Bloom, Galactic Tide, …)
- Deterministic FNV-1a hash + Mulberry32 PRNG — same input, same aura, every time
- 5-color palette per archetype, click any swatch to copy the hex
- Energy, Calm, Magnetism, Clarity scores with animated bars
- Canvas-rendered aura visualization (radial gradients + particles)
- Share card generator (1080×1350, TikTok/IG-friendly, native Web Share API + download fallback)
- Glassmorphism UI with animated background orbs
- Fully responsive, works on mobile out of the box
- No tracking, no accounts, no API calls — everything runs in the browser

## Quick Start

```bash
git clone https://github.com/Punkrose/AuraScope.git
cd AuraScope
# Open index.html in a browser, or:
python3 -m http.server 8080
# → http://localhost:8080
```

## Deploy to GitHub Pages

```bash
git push origin main
# In repo settings → Pages → deploy from main / root
```

That's it. No build step. No bundler. No backend.

## How It Works

1. **Hash** — your name + vibe text are concatenated and hashed with FNV-1a (32-bit).
2. **Seed** — the hash seeds a Mulberry32 PRNG.
3. **Archetype** — the PRNG selects 1 of 24 archetypes, each with a name, label, and 5-color palette.
4. **Scores** — energy, calm, magnetism, clarity are sampled from the PRNG with archetype-flavored bias.
5. **Reading** — two reading sentences and one closer are picked from a curated pool.
6. **Visual** — the aura is rendered on canvas: starfield + concentric radial gradients + particle trails using the archetype palette.
7. **Card** — on share/download, a 1080×1350 PNG is composed from the aura + text + palette swatches.

## Archetypes

Solar Flare · Midnight Velvet · Crystal Tide · Sage Garden · Lavender Haze · Ember Wolf · Cyber Bloom · Honey Sun · Ocean Drift · Rose Quartz · Aurora Veil · Stormcaller · Peach Bloom · Indigo Mystic · Citrus Spark · Snow Petal · Coral Reef · Moonlit Forest · Gold Phoenix · Plum Velvet · Iceberg Sky · Cherry Static · Galactic Tide · Mint Whisper

## Project Structure

```
aura-scope/
├── index.html      # markup
├── styles.css      # glass UI, gradient orbs, bar animations
├── aura.js         # hash, archetypes, canvas renderer, card builder
├── README.md
└── LICENSE
```

## Tech

- Vanilla JS, vanilla CSS, single HTML file — no framework, no build
- Canvas 2D for aura rendering and share-card composition
- Web Share API with download fallback
- ~12 KB JS uncompressed

## License

MIT
