# PRD v2: Teardown Portfolio (Scrollytelling Device)

*Owner: \[Your Name\] · Field: IT / Software · Language: English · Status: Draft v2, replaces the realistic-phone PRD*

## 1. Overview

A CV website where the visitor scrolls to **take a device apart**. Each internal component is a chapter of the CV, and each component is chosen because its real-world job mirrors what that CV section says about me. Labels on the exploded parts are "spec sheet" lines built from my real CV data, so the visitor gets a summary of my profile before opening any chapter.

This version drops the realistic phone. The device is a **stylized, generic teardown model** with a dark blueprint look, built from code (no heavy 3D model).

## 2. What changed from v1

| Topic | v1 | v2 |
| --- | --- | --- |
| Visual idea | Realistic phone, apps on a screen | Exploded device, components as CV chapters |
| Mapping | Apps to CV sections | Component function to CV meaning (see section 4) |
| Look | Playful pastel to realistic | Dark blueprint, mono labels, one accent per chapter |
| 3D asset | `.glb` model | Procedural layers (plates, chips, rings), no model file |
| Labels | Names only | Spec-sheet labels with real CV data |
| Chapters | 5 | 6 (Education split from Experience) |

Unchanged and approved: scroll-driven story, **Option B** desktop layout (device left, large-text reader panel right), mobile bottom sheet, Skip to Contact.

## 3. Goals and non-goals

**Goals**

- Memorable, unique first impression for IT recruiters and engineers.
- Every metaphor is explained: the visitor must understand *why* a component represents a CV section.
- CV content readable in large type, reachable in at most 2 interactions.
- Fast and light: no large model files.

**Non-goals**

- No real brand logos or exact copies of any real device.
- No backend or CMS in v1.
- No features outside this PRD without approval (see section 10).

## 4. Component to CV mapping (core of the concept)

| # | Component | CV section | Why it fits | Spec-label example (data comes from the CV) |
| --- | --- | --- | --- | --- |
| 1 | **SIM card** | Profile | A SIM is the identity on the network | `SIM · IDENTITY` / Your Name · Indonesia |
| 2 | **SoC chip** | Skills | The chip decides what a device can do | `SoC · 8 CORES` / JS, Python, React, SQL |
| 3 | **Battery** | Experience | Each role is a charge cycle; runtime is experience | `BATTERY · 2 CYCLES` / 1 role + 1 internship |
| 4 | **Storage** | Education | Where knowledge is stored | `STORAGE · B.Sc. INFORMATICS` / GPA 3.7, 3 certificates |
| 5 | **Display** | Projects | The display shows what the device produces | `DISPLAY · 3 PROJECTS` / rendered, shipped, live |
| 6 | **Antenna** | Contact | No signal, no connection | `ANTENNA · SIGNAL: STRONG` / reply within 24h |

Decorative layers (no CV meaning, dimmed): back cover, camera module, front glass. The camera is intentionally decorative because there is no honest CV match.

**Rule:** labels are generated from the CV data file (for example core count = number of skills), so the numbers can never drift from the content.

## 5. Experience flow

1. **Intro**: device rests showing its back, then lifts and turns.
2. **Teardown**: layers separate along depth, spec labels fade in.
3. **Chapters 1 to 6** (order: Profile, Skills, Experience, Education, Projects, Contact). Per chapter: the focused layer moves forward and glows, the others dim, a one-line "why this component" appears, then the reader panel reveals items one by one and scrolls if content is long.
4. **Outro**: Contact stays open with the call-to-action.

Always available: **Skip to Contact**, progress bar, and a semantic plain-HTML CV for accessibility and SEO.

## 6. Layout requirements

- **Desktop (900px and up)**: device shifts left, caption slides right, reader panel on the right with text of at least 17px.
- **Mobile**: device shrinks to the upper half, reader panel is a bottom sheet (about 42% height, text of at least 15px), only the focused label is shown.
- Fallbacks: no WebGL shows the content in the panel only; `prefers-reduced-motion` shows a static exploded image with the same content.

## 7. Visual direction

Dark blueprint: near-black blue background with faint grid, thin glowing edges, monospace labels (JetBrains Mono) with a clean sans for body (Space Grotesk). One accent per chapter: teal (Profile), blue (Skills), amber (Experience), lime (Education), violet (Projects), rose (Contact). Light mode is not in v1.

## 8. Technical approach

| Area | Choice |
| --- | --- |
| Build | Vite + TypeScript (vanilla Three.js) |
| 3D | Procedural layers: extruded rounded plates, boxes, cylinders, edge lines |
| Content | One typed `cv.ts` / JSON file drives panel items and spec labels |
| Motion | Scroll progress with smoothing (Lenis + GSAP ScrollTrigger from Phase 3) |
| Hosting | Vercel or Netlify (static) |

## 9. Phases

> **Working rule:** one phase at a time. After each phase, stop, show the result with a pass/fail checklist, and wait for approval. No phase starts without a go-ahead.

### Phase 0: Foundation and decisions

Stack, project skeleton, `cv.ts` data schema, design tokens, performance budget, English content outline. **Exit:** stack, schema, and content outline approved.

### Phase 1: Teardown scene

Layer system (7 to 9 layers), materials, lighting, intro lift, explode and re-assemble on scroll. **Exit:** the teardown looks and feels right; layers are readable and not cluttered.

### Phase 2: Spec-sheet labels and focus system

Data-driven labels, per-chapter focus (pull forward, glow, dim others), "why this component" lines, label collision handling. **Exit:** every label is understandable without explanation.

### Phase 3: Reader panel and scroll choreography

Desktop panel, mobile bottom sheet, item reveal and in-panel scroll, camera moves, pacing, Skip to Contact, tap-to-jump. **Exit:** the full six-chapter flow works on desktop and mobile with placeholder content.

### Phase 4: Real content (English)

Final copy, projects with links, CV PDF download, polish of each chapter. **Exit:** content, copy, and details approved.

### Phase 5: Performance, accessibility, fallbacks

Adaptive quality, loading screen, semantic HTML CV, keyboard navigation, reduced-motion and no-WebGL paths. **Exit:** targets in section 11 met.

### Phase 6: QA, deploy, handoff

Cross-browser tests, SEO and social preview, deploy, README on editing content. **Exit:** launch approved.

## 10. Parking lot (needs approval, not built by default)

| # | Idea | Effort | Risk |
| --- | --- | --- | --- |
| A | Subtle UI sound with mute | Low | Can annoy |
| B | Re-assemble animation at the end (device closes up) | Medium | Longer scroll |
| C | Light mode | Medium | Extra design pass |
| D | Hover/tap a part to see a tiny "datasheet" tooltip | Low | None |
| E | Gyroscope tilt on mobile | Low | iOS permission prompt |
| F | Software-layer alternative (UI, logic, data, network) as a second theme | High | Concept split |

## 11. Success metrics

- Initial payload under 2 MB (no model files).
- 60 fps on a modern laptop, 30+ fps on a mid-range phone.
- Lighthouse Accessibility 90+, SEO 90+.
- Contact or CV download reachable in 2 interactions.
- In a quick test, a first-time visitor can explain why "battery = experience" without help.

## 12. Open questions

1. Is the dark blueprint direction final, or should a lighter option be explored?
2. Do you want the re-assemble ending (parking lot B)?
3. Which real data should feed the spec labels (skill count, roles, certificates, projects)?
4. Hosting and domain preference?

## 13. Risks

- Teardown can feel long or confusing, mitigated by one explode scene and a short "why" line per chapter.
- Label clutter on small screens, mitigated by showing only the focused label on mobile.
- Metaphor fatigue, mitigated by keeping the reader panel plain and highly readable.
