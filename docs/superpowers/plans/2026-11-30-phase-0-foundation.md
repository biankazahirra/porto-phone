# Phase 0: Foundation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Working project skeleton, design tokens, English content outline, and recorded decisions for the scrollytelling phone portfolio.

**Architecture:** Vite + vanilla TypeScript. Three.js, GSAP, and Lenis are installed; the scene arrives in Phase 1. Content lives in one typed module. Styles use CSS custom properties copied from the approved prototype palette.

**Tech Stack:** Vite 8, TypeScript 7, three 0.187, gsap 3.15, lenis 1.3, vitest 5.

> Executed with vanilla TypeScript instead of React, per the supplementary decisions and `docs/DECISIONS.md` row 1.

**Spec:** `docs/superpowers/specs/2026-11-30-porto-phone-design.md`

## Global Constraints

- Playful pastel palette from `PROTOTYPE.html`; coral body `#ff6b6b`; ink `#2b1d3a`.
- Final copy in English. Placeholders until Phase 4.
- Initial payload < 5 MB; model < 2 MB compressed; first meaningful load < 3 s on 4G.
- 60 fps laptop, 30+ fps mid-range phone; Lighthouse a11y and SEO 90+.
- No backend, no CMS, no extra libraries beyond the approved list.
- Self-host fonts; no runtime request to fonts.googleapis.com.

## Review Focus

- Missing or empty content field breaks an app screen at runtime → content test asserts every app has a title, color, caption, and at least one item.
- Duplicate app color makes icons indistinguishable → test asserts five distinct colors.
- Placeholder text leaking into production unnoticed → placeholders are prefixed `TODO:` and listed in the decisions log.

---

### Task 1: Project skeleton

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/app/App.tsx`, `src/styles/global.css`

**Interfaces:**
- Produces: `App` default export from `src/app/App.tsx`; mounts `#root` in `index.html`.

- [ ] **Step 1: Scaffold Vite React-TS project in place**

Run: `npm create vite@latest . -- --template react-ts`
Expected: files created without touching `PRD.md`, `PROTOTYPE.html`, `docs/`, `.opencode/`.

- [ ] **Step 2: Install approved dependencies**

Run: `npm i three @react-three/fiber @react-three/drei gsap lenis @fontsource/fredoka`
Run: `npm i -D vitest @types/three`
Expected: exit code 0.

- [ ] **Step 3: Create folder structure and a boot screen**

Create `src/app/App.tsx` rendering a full-viewport `<main>` with the text `Portfolio` and `src/styles/global.css` importing `@fontsource/fredoka/400.css`, `600.css`, `700.css`.
`src/main.tsx` imports `./styles/global.css` and renders `<App />`.

- [ ] **Step 4: Verify build and dev server**

Run: `npm run build`
Expected: exit code 0, `dist/` created.
Run: `npm run dev` in background, then `Invoke-WebRequest http://localhost:5173` 
Expected: HTTP 200. Stop the server.

- [ ] **Step 5: Initialize git and commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Vite React TypeScript project"
```

---

### Task 2: Design tokens

**Files:**
- Create: `src/styles/tokens.css`
- Modify: `src/styles/global.css`

**Interfaces:**
- Produces: CSS variables `--bg`, `--bg-2`, `--bg-3`, `--ink`, `--coral`, `--app-profile`, `--app-projects`, `--app-experience`, `--app-skills`, `--app-contact`, `--font-sans`.

- [ ] **Step 1: Write `src/styles/tokens.css` with the prototype palette**

Light: `--bg:#ffe8c2`, `--bg-2:#ffc2d6`, `--bg-3:#b9e4ff`, `--ink:#2b1d3a`, `--coral:#ff6b6b`.
Apps: `--app-profile:#ff7a9a`, `--app-projects:#7c9cff`, `--app-experience:#ffb347`, `--app-skills:#3ddc84`, `--app-contact:#34c759`.
Dark via `@media (prefers-color-scheme: dark)`: `--bg:#1e1534`, `--bg-2:#3b1d4d`, `--bg-3:#12304a`, `--ink:#fff3e0`.
`--font-sans: "Fredoka", system-ui, sans-serif`.

- [ ] **Step 2: Import tokens before global rules and set body base**

`src/styles/global.css` imports `./tokens.css`, sets `body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-sans)}`.

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: exit code 0.

- [ ] **Step 4: Commit**

```bash
git add src/styles
git commit -m "feat: add design tokens from approved prototype palette"
```

---

### Task 3: English content outline

**Files:**
- Create: `src/content/cv.ts`, `src/content/cv.test.ts`

**Interfaces:**
- Produces: `type CvApp = { id: AppId; title: string; emoji: string; color: string; caption: string; items: string[] }`; `const CV_APPS: CvApp[]`; `type AppId = "profile" | "projects" | "experience" | "skills" | "contact"`; `const CV_META = { name: string; role: string; location: string; email: string }`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { CV_APPS, CV_META } from "./cv";

describe("cv content", () => {
  it("has five apps in order", () => {
    expect(CV_APPS.map((a) => a.id)).toEqual([
      "profile", "projects", "experience", "skills", "contact",
    ]);
  });
  it("gives every app title, emoji, color, caption, and items", () => {
    for (const app of CV_APPS) {
      expect(app.title.length).toBeGreaterThan(0);
      expect(app.emoji.length).toBeGreaterThan(0);
      expect(app.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(app.caption.length).toBeGreaterThan(0);
      expect(app.items.length).toBeGreaterThan(0);
    }
  });
  it("uses five distinct app colors", () => {
    expect(new Set(CV_APPS.map((a) => a.color)).size).toBe(5);
  });
  it("has meta name, role, location, and email", () => {
    for (const value of Object.values(CV_META)) expect(value.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/content/cv.test.ts`
Expected: FAIL, cannot resolve `./cv`.

- [ ] **Step 3: Write `src/content/cv.ts`**

Five apps with English placeholder items prefixed `TODO:` (profile summary, three project cards, three timeline entries, seven skills, contact links). Colors use the app token values. Add `"test": "vitest run"` to `package.json` scripts.

- [ ] **Step 4: Run test, expect pass**

Run: `npm test`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add src/content package.json
git commit -m "feat: add English CV content outline"
```

---

### Task 4: Decisions log and performance budgets

**Files:**
- Create: `docs/DECISIONS.md`, `docs/PERFORMANCE_BUDGET.md`

**Interfaces:**
- Produces: written record only; no code imports.

- [ ] **Step 1: Write `docs/DECISIONS.md`**

Record: stack B, procedural phone, CSS3D screen, playful palette, English copy, Vercel static, self-hosted Fredoka, model under 2 MB, placeholder policy (`TODO:`).

- [ ] **Step 2: Write `docs/PERFORMANCE_BUDGET.md`**

Copy the PRD metrics verbatim: initial payload < 5 MB, model < 2 MB, first meaningful load < 3 s on 4G, 60 fps laptop, 30+ fps mid-range, Lighthouse a11y 90+, SEO 90+. Add one line per planned lever: pixel ratio cap 2, shadow map ≤ 1024, DOF off on mobile, HDR ≤ 1k.

- [ ] **Step 3: Commit**

```bash
git add docs
git commit -m "docs: record Phase 0 decisions and performance budgets"
```

---

### Task 5: Phase 0 gate

- [ ] **Step 1: Run full verification**

Run: `npm test`
Run: `npm run build`
Expected: both exit 0.

- [ ] **Step 2: Report and stop**

Report completed files, commands and results, blockers, decisions needed, next phase. Wait for approval.
