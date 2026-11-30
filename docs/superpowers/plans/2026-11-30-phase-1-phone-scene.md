# Phase 1: Realistic Phone and Scene — Implementation Plan

**Goal:** A convincing generic phone in a lit 3D scene that flips up and wakes as the visitor scrolls.

**Architecture:** One scene module owns renderer, camera, environment, contact shadow, and the loaded GLB. A pure `wakePose()` maps scroll progress to phone transform so it can be tested without WebGL. Scroll smoothing stays a plain lerp until Phase 3 adds GSAP and Lenis.

**Tech Stack:** Vite 8, TypeScript, three 0.187, GLTFLoader.

**Spec:** `docs/superpowers/specs/2026-11-30-porto-phone-design.md`

## Global Constraints

- `.glb` from `public/models/phone.glb`, 168 KB, loaded with `GLTFLoader`.
- PBR materials, environment lighting, contact shadow, clearcoat on glass.
- Pixel ratio capped at 2; ACES tone mapping; sRGB output.
- No new dependencies beyond three, gsap, lenis, vitest.
- Fallback: no WebGL or `prefers-reduced-motion` shows a flat 2D phone placeholder.
- 60 fps laptop, 30+ fps mid-range phone.

## Review Focus

- Phone invisible on load because the GLB has not finished → loading label stays until `ready` resolves.
- Reduced motion users get a black canvas → fallback element shown and renderer never started.
- Window resize distorts the phone → camera aspect and renderer size update on resize.

---

### Task 1: Wake pose math

**Files:**
- Create: `src/scene/wake.ts`, `src/scene/wake.test.ts`

**Interfaces:**
- Produces: `wakePose(p: number, mx?: number, my?: number, t?: number): Pose` where `Pose = { rotation: [number, number, number]; position: [number, number, number] }`; `clamp01(v: number): number`; `easeInOutQuad(v: number): number`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { wakePose } from "./wake";

describe("wakePose", () => {
  it("starts face down and low at p=0", () => {
    const pose = wakePose(0);
    expect(pose.rotation[0]).toBeCloseTo(-1.25, 2);
    expect(pose.rotation[1]).toBeCloseTo(Math.PI + 0.6, 2);
    expect(pose.position[1]).toBeCloseTo(-0.9, 2);
  });
  it("is upright and centered once p reaches 0.12", () => {
    const pose = wakePose(0.12);
    expect(pose.rotation[0]).toBeCloseTo(0, 3);
    expect(pose.rotation[1]).toBeCloseTo(0, 3);
    expect(pose.position[1]).toBeCloseTo(0, 3);
  });
  it("stays upright beyond the wake range", () => {
    expect(wakePose(0.6)).toEqual(wakePose(1));
  });
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run src/scene/wake.test.ts`
Expected: FAIL, cannot resolve `./wake`.

- [ ] **Step 3: Implement `src/scene/wake.ts`**

Constants `WAKE_END = 0.12`, `START_ROT = [-1.25, Math.PI + 0.6, 0.35]`, `START_POS = [0, -0.9, -1.2]`. Ease `clamp01(p / WAKE_END)`, blend from start to zero, add parallax `-my * 0.12 * e` on x and `mx * 0.3 * e` on y, add idle bob `Math.sin(t) * 0.05 * e` on y.

- [ ] **Step 4: Run test, expect pass**

Run: `npx vitest run src/scene/wake.test.ts`
Expected: PASS, 3 tests.

---

### Task 2: Scene, environment, and contact shadow

**Files:**
- Create: `src/scene/stage.ts`, `src/scene/environment.ts`, `src/scene/contact-shadow.ts`

**Interfaces:**
- Produces: `createStage(canvas: HTMLCanvasElement): { scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; resize(): void; render(): void }`; `createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture`; `createContactShadow(): THREE.Mesh`.

- [ ] **Step 1: Write `environment.ts`**

Build a `THREE.Scene` with a `SphereGeometry(20)` backside shell color `0x303038` and five emissive planes, then return `new THREE.PMREMGenerator(renderer).fromScene(room, 0.04).texture`.

- [ ] **Step 2: Write `contact-shadow.ts`**

128x128 canvas radial gradient from `rgba(0,0,0,.6)` to transparent, `CanvasTexture`, plane 2.6x3.8, rotated flat, positioned at `(0, -1.5, -1.2)`, `depthWrite: false`, transparent.

- [ ] **Step 3: Write `stage.ts`**

Renderer `{ canvas, alpha: true, antialias: true }`, `setPixelRatio(Math.min(devicePixelRatio, 2))`, `outputColorSpace = THREE.SRGBColorSpace`, `toneMapping = THREE.ACESFilmicToneMapping`, exposure 1.05. Camera fov 35, near 0.1, far 50, z 6.77. Add environment, a directional light at `(2, 4, 5)` intensity 0.5, and the contact shadow.

- [ ] **Step 4: Verify**

Run: `npx tsc -b`
Expected: exit 0.

---

### Task 3: Load the GLB with PBR materials

**Files:**
- Create: `src/scene/phone.ts`

**Interfaces:**
- Consumes: `public/models/phone.glb`.
- Produces: `loadPhone(loader: GLTFLoader): Promise<THREE.Group>`.

- [ ] **Step 1: Write `phone.ts`**

`loader.loadAsync("/models/phone.glb")`, then traverse meshes: set `envMapIntensity = 1.2`; for materials named `backglass`, `screen`, `lensglass` replace with `MeshPhysicalMaterial` keeping color and roughness, `clearcoat: 1`, `clearcoatRoughness` 0.25 for backglass and 0.03 for the rest, `envMapIntensity: 1.4`. Return `gltf.scene`.

- [ ] **Step 2: Verify**

Run: `npx tsc -b`
Expected: exit 0.

---

### Task 4: Wire scroll, loading, and fallback

**Files:**
- Modify: `index.html`, `src/main.ts`, `src/styles/global.css`

**Interfaces:**
- Consumes: `createStage`, `createEnvironment`, `createContactShadow`, `loadPhone`, `wakePose`.

- [ ] **Step 1: Add stage markup to `index.html`**

`#stage` with `<canvas id="gl">`, `#loading` label `Loading…`, `#fallback` hidden block containing a coral rounded rectangle, and `<div id="space">` at `height: 800vh`.

- [ ] **Step 2: Write `src/main.ts`**

Detect `matchMedia("(prefers-reduced-motion: reduce)")` and WebGL support; on failure show `#fallback` and stop. Otherwise create stage, load phone, hide `#loading`, track `scrollY / (scrollHeight - innerHeight)`, smooth with lerp 0.1, apply `wakePose(p, mx, my, t)` to the phone group each frame, update `camera.lookAt(0,0,0)`, render.

- [ ] **Step 3: Add styles**

`#stage{position:fixed;inset:0;overflow:hidden}`, `#gl{width:100%;height:100%;display:block}`, `#space{height:800vh}`, `#loading` centered, `#fallback` centered coral phone 1.4:2.9 with radius.

- [ ] **Step 4: Verify**

Run: `npm test` and `npm run build`
Expected: both exit 0. Start dev server, open the page, confirm the phone appears, flips up over the first 12% of scroll, and no console errors.

- [ ] **Step 5: Commit and push**

```bash
git add -A
git commit -m "feat: add realistic 3D phone scene with scroll wake"
git push origin main
```
