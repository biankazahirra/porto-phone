# Phase 0 v2: Foundation for the Teardown Portfolio — Implementation Plan

**Goal:** Rebase the Phase 0 foundation on PRD v2: dark blueprint tokens, six-chapter data schema, data-driven spec labels, new budgets.

**Architecture:** Vanilla TypeScript + Vite. Content stays one typed module. Spec labels are pure functions over that data so counts cannot drift. The 3D teardown scene arrives in Phase 1; the realistic-phone scene and its GLB are removed.

**Spec:** `PRD.md` (v2) and `docs/superpowers/specs/2026-11-30-porto-phone-design.md`

## Global Constraints

- Six chapters, fixed order: Profile, Skills, Experience, Education, Projects, Contact.
- Components: SIM, SoC, Battery, Storage, Display, Antenna; decorative back cover, camera, front glass.
- Accents: teal `#5eead4`, blue `#60a5fa`, amber `#fbbf24`, lime `#a3e635`, violet `#a78bfa`, rose `#fb7185`.
- Dark blueprint only; no light mode in v1.
- Fonts: Space Grotesk (body), JetBrains Mono (labels), self-hosted.
- No model files; initial payload under 2 MB.
- English copy; placeholder data until Phase 4.
- No new dependencies beyond three, gsap, lenis, vitest, fontsource packages.

## Review Focus

- Spec-label numbers drift from content after an edit → labels are computed, tested against item counts.
- Chapter order or count changes silently → test pins the six ids in order.
- Missing accent or why-line leaves a chapter unreadable → schema test requires every field.
- Old realistic-phone code stays and loads a deleted GLB → removed in this phase.

---

### Task 1: Tokens and fonts

**Files:** `src/styles/tokens.css`, `src/styles/global.css`, `package.json`

- [ ] **Step 1: Swap fonts**

Run: `npm uninstall @fontsource/fredoka`
Run: `npm install @fontsource/space-grotesk @fontsource/jetbrains-mono`
Expected: exit 0.

- [ ] **Step 2: Rewrite `tokens.css`**

`--bg:#070b12`, `--bg-glow:#13203a`, `--ink:#e8eef5`, `--grid:rgba(94,234,212,.06)`, `--teal:#5eead4`, `--blue:#60a5fa`, `--amber:#fbbf24`, `--lime:#a3e635`, `--violet:#a78bfa`, `--rose:#fb7185`, `--panel:rgba(12,18,28,.88)`, `--line:rgba(255,255,255,.12)`, `--font-sans:"Space Grotesk",system-ui,sans-serif`, `--font-mono:"JetBrains Mono",monospace`.

- [ ] **Step 3: Update `global.css`**

Import `space-grotesk/latin-400.css`, `latin-500.css`, `latin-700.css`, `jetbrains-mono/latin-500.css`, `latin-700.css`. Body uses `--bg`, `--ink`, `--font-sans`.

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: exit 0.

---

### Task 2: Six-chapter schema and content

**Files:** `src/content/cv.ts`, `src/content/labels.ts`, `src/content/cv.test.ts`, `src/content/labels.test.ts`

**Interfaces:**
- Produces: `ChapterId`, `CvItem` (kinds: profile, text, chips, project, timeline, skill, action, call), `Chapter` (`id`, `title`, `component`, `accent`, `caption`, `why`, `items`), `CHAPTERS: Chapter[]`, `CV_META`, `specLine(id: ChapterId): { title: string; detail: string }`.

- [ ] **Step 1: Write failing tests**

`cv.test.ts`: six ids in order; every chapter has component, accent matching `/^#[0-9a-f]{6}$/i`, caption, why starting with `// why`, and at least one item; accents are six distinct values.
`labels.test.ts`: skills title equals `SoC · ${skills.length} CORES`; projects title equals `DISPLAY · ${projects.length} PROJECTS`; battery detail counts roles and internships from timeline titles; profile detail equals `${CV_META.name} · ${CV_META.location}`; education detail includes certificate count.

- [ ] **Step 2: Run tests, expect failure**

Run: `npx vitest run src/content`
Expected: FAIL, cannot resolve `./labels`.

- [ ] **Step 3: Implement `cv.ts` and `labels.ts`**

Six chapters in PRD order with English placeholder items from the approved teardown prototype. `specLine` switches on id and derives every number from `CHAPTERS`.

- [ ] **Step 4: Run tests, expect pass**

Run: `npm test`
Expected: PASS.

---

### Task 3: Remove the v1 scene

**Files:** delete `src/scene/`, `public/models/phone.glb`; rewrite `src/main.ts`, `index.html`, `src/styles/global.css` stage rules.

- [ ] **Step 1: Delete old modules and model**

Remove the realistic-phone scene, wake math and test, and the GLB.

- [ ] **Step 2: Replace `main.ts` with a static Phase 0 placeholder**

Render a centered `TEARDOWN` label and `Phase 0 foundation` line inside `#stage`. No Three.js yet.

- [ ] **Step 3: Verify**

Run: `npm test` and `npm run build`
Expected: both exit 0.

---

### Task 4: Docs, budgets, commit

**Files:** `docs/DECISIONS.md`, `docs/PERFORMANCE_BUDGET.md`, `docs/superpowers/specs/2026-11-30-porto-phone-design.md`

- [ ] **Step 1: Update budgets**

Initial payload under 2 MB, no model files, 60/30 fps, Lighthouse 90+.

- [ ] **Step 2: Update decisions**

Record: v2 teardown replaces v1 realistic phone; procedural layers; six chapters; dark blueprint; spec labels generated from data.

- [ ] **Step 3: Commit and push**

```bash
git add -A
git commit -m "feat: rebase foundation on teardown PRD v2"
git push origin main
```
