# Christina Doolan — design portfolio

Built with [Astro](https://astro.build). Every page is turned into plain HTML
before it's published.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:4321.

## Where things live

- `src/pages/` — one file per page. `index.astro` is the home page.
- `src/react/` — the case studies and the Work/Résumé pages (React, prepared
  ahead of time by Astro).
- `public/` — images, motion scripts (`public/assets/`), the CNAME and anything
  else served as-is. `home-a.html`–`home-e.html` are the earlier home
  prototypes.

## Publishing

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site
and publishes it to GitHub Pages. In the repository settings, Pages → Source
must be set to "GitHub Actions".
