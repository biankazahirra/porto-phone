# Teardown Portfolio

[Explore the live portfolio](https://biankazahirra-portfolio.vercel.app/)

Scroll to take a phone apart. Each component reveals part of my résumé, from skills and experience to selected projects. The display links to my OpsLedger case study and public repositories.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm test
npm run build
```

Output in `dist/`.

## Edit content

All copy lives in `src/content/cv.ts` (chapters, items) and `src/content/labels.ts` (spec-sheet labels, derived from data). Edit text there; the UI updates automatically. Chapter order and accents are defined in `CHAPTERS`.

## Deploy

Static site. Deploy `dist/` to Vercel or Netlify. No server required.

## Accessibility

Semantic CV is rendered in `#cv` for screen readers and SEO. Reduced-motion and no-WebGL paths show a static view.
