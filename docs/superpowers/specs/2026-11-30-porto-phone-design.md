# Design: Scrollytelling Smartphone Portfolio

Date: 2026-11-30
Source: `PRD.md`, `PROTOTYPE.html`
Status: awaiting approval

## Intent

A CV site where scrolling drives a realistic 3D phone that wakes, unlocks, and opens five apps holding the CV content. The visitor should remember the site and still reach contact in two interactions.

## Goals

- Memorable first impression for IT recruiters and hiring managers.
- Believable phone: PBR materials, HDRI lighting, contact shadow, real UI on the screen.
- Every CV section reachable in at most two interactions.
- Desktop and mobile, with a 2D fallback.

## Non-goals

- No CMS, backend, or database in v1.
- No real brand logos, icons, or UI cloning.
- No features outside the PRD and the parking lot.

## Anti-goals

- A heavy scene that stutters on a mid-range phone.
- A realistic phone that loses the prototype's playful character.
- Text that becomes unreadable because it lives in a texture.

## Constraints

- Initial payload under 5 MB; 3D model under 2 MB compressed.
- First meaningful load under 3 s on 4G.
- 60 fps on a modern laptop, 30+ fps on a mid-range phone.
- Lighthouse Accessibility 90+, SEO 90+.
- One phase at a time, each ending in a stop for approval.

## Approaches considered

**A. Vanilla TypeScript + Three.js.** Smallest bundle, full control. Cost: five app screens hand-managed, more UI code.

**B. React + React Three Fiber + drei.** Scene as components, screen UI stays React DOM inside CSS3DRenderer. drei supplies `Environment`, `ContactShadows`, `useGLTF` with Draco. Cost: roughly 60-80 KB gzip over three.

**C. Astro/static with a 3D island.** Best SEO and load time, but loses the "use the phone" story.

**Picked: A, vanilla TypeScript + Three.js.** The approved reference prototypes are already vanilla Three.js with plain DOM, and the only state is scroll progress plus one active app. Vanilla keeps the bundle minimal, avoids a framework layer between the scroll timeline and the DOM screen, and matches the reference most closely. GSAP ScrollTrigger and Lenis stay outside the render loop.

## Decisions

- **Palette:** keep the prototype's playful pastel direction. Coral body, pastel gradients, rounded shapes. Chosen by the user; realism comes from materials and lighting, not from a neutral palette.
- **Phone model:** loaded from a `.glb` through `GLTFLoader`, per the approved decision. The custom generic model is extracted from the approved reference prototype into `public/models/phone.glb` (168 KB, meshes: frame, backglass, screen, camera, lens rings, flash, buttons, speaker dots). It is replaceable by a licensed CC0/CC-BY model under 2 MB with the license documented. No brand shapes or logos.
- **Screen mapping:** CSS3DRenderer, so app UI is real DOM with crisp text, real links, and focus handling. A thin glass mesh sits in front for reflections and bloom.
- **Environment:** small HDR (1k) or procedural `RoomEnvironment`, decided during Phase 1 by measured size and look.
- **Scroll:** GSAP ScrollTrigger drives the master timeline; Lenis provides smoothed scrolling.
- **Fallback:** 2D CSS phone layout when WebGL is unavailable or `prefers-reduced-motion` is set, plus a plain semantic HTML CV page linked from the site.
- **Content language:** English for final copy, matching the PRD. Placeholders until Phase 4.
- **Hosting:** static on Vercel.
- **Desktop layout (Option B):** after the home screen the phone shifts left about 17vw and a reader panel (42vw, cream background, 17-25px type) mirrors the active app content. Breakpoint 900px.
- **Mobile layout:** no reader panel; the phone zooms to fit the viewport and content scrolls inside the screen.
- **Content is data-driven:** one typed `CV_APPS` config with item kinds profile, text, chips, project, timeline, skill, action, call.

## What is left to the builder

- Exact HDR choice and light rig values.
- Phone proportions, camera module layout, and button placement.
- App screen layouts inside the playful system.
- Camera path keyframes and pacing per scene.
- Performance tuning values: pixel ratio cap, shadow map size, DOF on/off thresholds.

## Phase gates

Phase 0 through Phase 6 as listed in the PRD. Each phase ends with a report and a stop for approval.

## v2 Teardown (supersedes v1 sections above)

PRD v2 replaces the realistic phone with a stylized teardown device built from code.

- Seven to nine procedural layers: back cover, camera, battery, storage, SoC, antenna, display, SIM, front glass.
- Six chapters map to components: SIM Profile, SoC Skills, Battery Experience, Storage Education, Display Projects, Antenna Contact.
- Dark blueprint theme: `#070b12` background, grid, Space Grotesk body, JetBrains Mono labels, one accent per chapter.
- Spec labels are computed from `cv.ts` so counts never drift.
- Desktop Option B unchanged: device left, reader panel right. Mobile uses a bottom sheet.
- No model files; initial payload target under 2 MB.
