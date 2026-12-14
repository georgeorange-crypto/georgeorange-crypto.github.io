# Counterpoint · Chen Zicong 陈子聪

An English and Simplified Chinese edition of Chen Zicong’s personal website. Built with Astro and published through the existing GitHub Pages workflow.

![Desktop opening with the celestial instrument over an ink landscape](.github/preview/desktop.webp)

[Mobile](.github/preview/mobile.webp) · [Chinese](.github/preview/chinese.webp) · [Night at sea](.github/preview/midnight.webp) · [Listening guide](.github/preview/writing.webp) · [Scheduling example](.github/preview/research-queue.webp)

## Explore the site

- **Home** opens above a mountain lake. Drag the instrument, use the arrow keys, or press Home to reset its angle. The small pause button beside the movement number stops animation independently of music.
- **Sound off** starts the suite. Use the arrows beside the landscape title to change movements, even in silence. The player controls volume and position. Closing it leaves playback running across internal navigation.
- **Research** includes an interactive thought experiment on scheduling and fairness. The three people in the queue are fictional.
- **Projects** retains all three original explorations, their dates, summaries and statuses. Each has a permanent link and a question to investigate.
- **Writing** pairs the Markdown notebook with listening notes. Select a movement, click its melody to seek, or download its MP3 and MIDI. The example essay remains a draft.
- **About** connects the academic biography to wider interests. **Now** retains the original November 2026 snapshot.
- **中文 / EN** switches between matching pages. The six original English routes remain in place. New posts use their original language and permalink in both indexes.

## Preview and release

This redesign started from `main` at `db4b554`. Review the `codex/counterpoint` branch before merging. The workflow in [.github/workflows/deploy.yml](.github/workflows/deploy.yml) still deploys on pushes to `main` or manual dispatch. A branch push alone does not deploy to Pages.

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4327
```

Visit [the English site](http://127.0.0.1:4327/) or [中文版](http://127.0.0.1:4327/zh/). For live editing use `npm run dev`. GitHub Pages serves the static output in `dist/` at the root of the user domain.

## Editing

| Change | Source |
| --- | --- |
| Biography metadata, links, projects and interests | [site.ts](src/data/site.ts) |
| Navigation, language routing and landscape titles | [edition.ts](src/data/edition.ts) |
| Homepage text and sections | [Home.astro](src/views/Home.astro) |
| Research, projects, writing, about, now | [Inside.astro](src/views/Inside.astro) |
| English and Chinese typography, themes | [global.css](src/styles/global.css) and [landscape.css](src/styles/landscape.css) |
| Motion and 3D projection | [orrery.ts](src/scripts/orrery.ts) |
| Music, theme, menu and local clock | [controls.ts](src/scripts/controls.ts) |

Keep project numbers stable for existing bookmarks. Leave optional email, Scholar, CV and project URLs empty until they can be shared. The public profile links to the repository owner’s GitHub account. Keep private material outside this repository. The draft flag hides an article from the generated site, while the Markdown source remains visible to anyone with repository access.

Place articles in `src/content/blog/`. For example, a file called `example.md` with this header would appear at `/writing/example/` after changing `draft` to `false`.

```yaml
---
title: "Article title"
description: "One sentence for the notebook index."
date: 2026-11-11
category: "Notebook"
featured: false
draft: true
---
```

The home page shows the two most recent public posts. The article index, pages and sitemap omit drafts. The site uses local fonts, canonical and alternate links, Open Graph metadata and no analytics.

## Art and sound

The three landscapes were created with OpenAI image generation for this edition, then encoded as WebP. The monogram, diagrams, instrument, textured spheres and project illustrations are drawn in code. The depth model projects inclined circular orbits onto Canvas, with a static inline SVG alternative. Animation is capped at 24 frames per second, pauses offscreen and starts paused with reduced motion. Only the first landscape is requested on initial entry. Audio has no source until a visitor requests playback.

| Movement | Musical idea | Files |
| --- | --- | --- |
| I · Celestial Drift | A–D–E–C in three beats above a sustained viola line | [MP3](public/music/mountains.mp3) · [MIDI](public/music/mountains.mid) |
| II · Countercurrents | A delayed entry against six rising and falling plucked notes | [MP3](public/music/tides.mp3) · [MIDI](public/music/tides.mid) |
| III · Plum Blossom | An expanded phrase in D major, returning briefly to the minor mode | [MP3](public/music/garden.mp3) · [MIDI](public/music/garden.mid) |

The suite was composed and synthesized for the site with AI assistance. No external recordings or sample libraries are used. [score.py](tools/score.py) holds the bars, dynamics and arrangement. [render.py](tools/render.py) synthesizes the keyboard, bowed and plucked voices and a stereo room response. [export.py](tools/export.py) writes editable seven-part MIDI files and the melody data used in the listening guide. MIDI players supply their own instrument sounds.

Audio regeneration is optional. Use Python 3.10+ in an isolated environment with an MP3-capable libsndfile. The site build uses the committed files directly.

```sh
python -m pip install numpy scipy soundfile
python tools/score.py
python tools/export.py
```

[Newsreader](public/fonts/newsreader-LICENSE.txt) and [DM Sans](public/fonts/dm-sans-LICENSE.txt) are self-hosted Latin variable fonts from Fontsource, under the SIL Open Font License 1.1. Chinese uses system fonts. Preview images in `.github/preview/` are browser captures and are excluded from the published site.
