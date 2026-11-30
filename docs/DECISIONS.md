# Decisions Log

| # | Date | Decision | Reason |
| --- | --- | --- | --- |
| 1 | 2026-11-30 | Stack: Vite + vanilla TypeScript + Three.js, GSAP ScrollTrigger, Lenis | Approved reference is vanilla; only state is scroll progress plus one active app; smallest bundle |
| 2 | 2026-11-30 | Phone loaded from `.glb` via `GLTFLoader`; custom generic model extracted from the approved reference prototype (`public/models/phone.glb`, 168 KB), replaceable by a licensed CC0/CC-BY model under 2 MB | User decision; no brand shapes or logos |
| 3 | 2026-11-30 | Screen rendered with CSS3DRenderer plus a glass mesh | Crisp DOM text, real links and focus handling |
| 4 | 2026-11-30 | Keep the playful pastel palette from `PROTOTYPE.html` | User decision; realism comes from materials and lighting |
| 5 | 2026-11-30 | Final copy in English | PRD requirement; prototype placeholders are Indonesian |
| 6 | 2026-11-30 | Static hosting on Vercel | No backend in v1 |
| 7 | 2026-11-30 | Fredoka self-hosted via `@fontsource/fredoka` | Avoids a render-blocking request to Google Fonts |
| 8 | 2026-11-30 | Placeholder copy comes from the approved reference (English, "Your Name"), replaced in Phase 4 | User will supply final content |
| 9 | 2026-11-30 | Desktop layout Option B: phone shifts left, reader panel on the right at 42vw | Approved in the supplementary decisions |
| 10 | 2026-11-30 | Mobile: no reader panel, phone zooms to fit, content scrolls inside the screen | Approved in the supplementary decisions |
| 11 | 2026-11-30 | Content lives in one typed `CV_APPS` config with item kinds | User edits copy without touching logic |
| 12 | 2026-11-30 | Desktop breakpoint 900px | From the approved reference prototype |
| 13 | 2026-11-30 | PRD v2 replaces the realistic phone with a procedural teardown device | User changed direction; no model files |
| 14 | 2026-11-30 | Six chapters: Profile, Skills, Experience, Education, Projects, Contact | Education split from Experience in v2 |
| 15 | 2026-11-30 | Dark blueprint visual identity, one accent per chapter | PRD v2 section 7; playful pastel retired |
| 16 | 2026-11-30 | Spec labels are computed from `cv.ts` data | Numbers cannot drift from content |

## Open

- HDR environment choice (1k HDR or procedural `RoomEnvironment`) — Phase 1.
- Whether the decorative floating shapes from the prototype survive the realistic upgrade — Phase 1.
