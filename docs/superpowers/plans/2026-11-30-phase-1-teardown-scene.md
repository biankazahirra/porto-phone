# Phase 1 v2: Teardown Scene — Implementation Plan

**Goal:** A procedural exploded device: nine layers, dark materials with accent edges, intro lift, and scroll-driven explode that reverses when scrolling back.

**Architecture:** `layers.ts` builds the geometry; `teardown.ts` holds the pure scroll math; `stage.ts` owns renderer, camera, and lights; `main.ts` wires scroll, lerp, and the render loop.

**Spec:** `PRD.md` v2 sections 5, 7, 8; `docs/superpowers/specs/2026-11-30-porto-phone-design.md`

## Global Constraints

- Nine layers, fixed order back to front: back cover, camera, battery, storage, SoC, antenna, display, SIM, front glass.
- Accents: slate `#64748b`, slate `#94a3b8`, amber `#fbbf24`, lime `#a3e635`, blue `#60a5fa`, rose `#fb7185`, violet `#a78bfa`, teal `#5eead4`.
- Dark plates `#10151f` with emissive accent and edge lines.
- Intro `p 0 → 0.10`, explode `p 0.10 → 0.26`; reversing scroll reassembles.
- Camera fov 35 at z 8.5. Mobile scale 0.5 and explode span halved.
- No labels, no reader panel yet (Phases 2 and 3).
- Pixel ratio capped at 2.

## Review Focus

- Explode never completes or overshoots → clamp and test the progress curve.
- Layers z-fight when stacked → stacked z values match the prototype spacing.
- Mobile explode leaves the viewport → span halved and scale 0.5.
- Resize distorts geometry → camera aspect updated on resize.

---

### Task 1: Teardown math

**Files:** `src/scene/teardown.ts`, `src/scene/teardown.test.ts`

**Interfaces:**
- Produces: `teardownPose(p: number, mx?: number, my?: number, t?: number, mobile?: boolean): { rotation: [number, number, number]; position: [number, number, number]; explode: number; intro: number; scale: number }`.

- [ ] **Step 1: Write failing test** — p=0 gives `explode 0`, `intro 0`, rotation x near `-1.2`; p=0.26 gives `explode 1`; p=0.5 and p=1 give the same result; mobile halves explode span and sets scale 0.5.
- [ ] **Step 2: Run, expect failure** — `npx vitest run src/scene/teardown.test.ts`.
- [ ] **Step 3: Implement** — `intro = ease(clamp01(p / 0.1))`, `explode = ease(clamp01((p - 0.1) / 0.16))`; rotation and position per prototype: `rotation.x = -1.2*(1-intro) + 0.15*explode - my*0.08`, `rotation.y = 2.6*(1-intro) - 0.75*explode + mx*0.2`, `rotation.z = 0.3*(1-intro)`, `position.y = -0.8*(1-intro) + (mobile ? 0.95*explode : 0)`, `position.z = -1.5*(1-intro)`, `scale = mobile ? 1 - 0.35*explode : 1`.
- [ ] **Step 4: Run, expect pass.**

---

### Task 2: Layers

**Files:** `src/scene/layers.ts`

**Interfaces:**
- Produces: `type Layer = { group: THREE.Group; stackedZ: number; explodedZ: number; accent: string }`; `buildLayers(): Layer[]`.

- [ ] **Step 1: Geometry helpers** — `roundedShape(w,h,r)`, `plate(shape, depth, accent, emissive)`, `edgeLines(geometry, accent)`, `addBox(group, size, accent, x, y, z, emissive)`.
- [ ] **Step 2: Build nine layers** with prototype dimensions and z pairs: back `-0.07/-2.9`, camera `-0.12/-2.3`, battery `-0.03/-1.7`, storage `-0.01/-1.1`, SoC `0/-0.45`, antenna `0.02/0.15`, display `0.055/0.7`, SIM `0.065/1.25`, front glass `0.08/2.0`. Camera module at `(0.38, 1.05, 0)` with three cylinders; antenna is a rounded ring with an inner hole; display gets a canvas texture with a placeholder render.
- [ ] **Step 3: Verify** — `npx tsc -b` exits 0.

---

### Task 3: Stage and wiring

**Files:** `src/scene/stage.ts`, `src/main.ts`, `index.html`, `src/styles/global.css`

- [ ] **Step 1: Stage** — renderer `{canvas, alpha:true, antialias:true}`, DPR cap 2, `SRGBColorSpace`, ambient 0.55, directional 0.8 at `(3,4,6)`, point light `#5eead4` 1.2 at `(-3,2,3)`, camera fov 35 z 8.5, resize handler.
- [ ] **Step 2: Markup** — `#stage` keeps the CSS grid background; add `<canvas id="gl">`, `#nogl` message, `#space` at `950vh`.
- [ ] **Step 3: Main** — lerp progress 0.1, pointer parallax 0.08, apply `teardownPose`, set each layer `position.z = stackedZ + (explodedZ*span - stackedZ) * explode`, render. Show `#nogl` when WebGL fails; static stacked layers under `prefers-reduced-motion`.
- [ ] **Step 4: Verify** — `npm test`, `npm run build`, dev server, screenshot at p=0 and p=0.3, zero console errors.
- [ ] **Step 5: Commit and push.**

```bash
git add -A
git commit -m "feat: add procedural teardown scene"
git push origin main
```
