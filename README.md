# Chen Zicong's Personal Website

A modern, lightweight personal website for **research, engineering, writing, and life**. Built with Astro and designed for free deployment on GitHub Pages.

> **Important:** This is a personalized *starter template*. Read and revise the public biography, project summaries, and example blog post before publishing. No fake publications, emails, or GitHub repositories are included.

## Start locally

Prerequisites: Node.js 22.12+ (prefer current LTS), Git, VS Code.

```bash
npm install
npm run dev
```

Open `http://localhost:4321` in your browser. To build, run `npm run build`.

## Personalize (edit in this order)

1. **`src/data/site.ts`**: your public name, university, tagline, links, projects, and interests. Keep unused links empty.
2. **`src/pages/*.astro`**: rewrite research, about, and now page text to reflect your own words. Do not claim achievements you haven't earned.
3. **`src/content/blog/hello-world.md`**: replace sample article with your own words or set `draft: true` to hide it. Make new posts as `.md` files in this folder.
4. **`astro.config.mjs`**: change `YOUR_USERNAME` to your actual GitHub username in the `site` field.
5. Optional: replace `public/favicon.svg`; put a CV PDF at `public/cv.pdf`, then set `site.cv = '/cv.pdf'`; add a portrait to `public` and modify the hero if desired.

## Deploy to GitHub Pages

1. Create a **public** repository named exactly `YOUR_USERNAME.github.io` (replace `YOUR_USERNAME` with your username).
2. Edit `astro.config.mjs` to set `site: 'https://YOUR_USERNAME.github.io'`. This repo type doesn't need an Astro `base` setting.
3. In the local project folder, run the commands below. If your GitHub repository already includes a README, prefer creating an empty repository and following the next steps carefully.

```bash
git init
git branch -M main
git add .
git commit -m "Create personal website"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_USERNAME.github.io.git
git push -u origin main
```

4. Open the repository on GitHub → **Settings → Pages → Build and deployment → Source** → choose **GitHub Actions**.
5. Open **Actions** and watch the deployment workflow. After successful deployment visit `https://YOUR_USERNAME.github.io/` (it may take a few minutes for the site to appear).

The `.github/workflows/deploy.yml` file uses the official `withastro/action@v5` (with Node.js 22) and GitHub Pages deployment action. Commit the generated `package-lock.json` after running `npm install`.

## How to add a blog post

Create `src/content/blog/my-new-post.md`:

```md
---
title: "My new post"
description: "One-line summary."
date: 2026-11-11
category: "Research"
featured: false
draft: false
---

Your Markdown article starts here.
```

Articles automatically appear at `/writing/my-new-post/`. To hide drafts, use `draft: true`.

## Design system

- **Light:** warm ivory, ink, quiet blue, copper highlights.
- **Dark:** navy-black, desaturated white, soft blue.
- **Typography:** DM Sans + DM Mono (font fallbacks provided); Georgia serif highlights.
- **Layout:** editorial spacing, responsive grids, accessible focus styles, light/dark toggle.
- **Content:** concise and verifiable; treat your website as an evolving notebook, not a finished CV.

## Notes

- The site is static and doesn't need a database.
- No analytics or tracking scripts are bundled; Google Fonts is loaded from an external CDN. For a fully self-hosted setup, replace fonts with local or system fonts.
- All demo copy is editable. Only publish content you're comfortable associating with your identity.
- If deploying to a **project repository** instead of `username.github.io`, add `base: '/repository-name'` to Astro config **and adjust site-root asset/navigation links**. This starter is configured for a user site.

References: [Astro deployment docs](https://docs.astro.build/en/guides/deploy/github/) · [GitHub Pages docs](https://docs.github.com/en/pages/quickstart).
