# PRD: Scrollytelling Smartphone Portfolio

*Owner: \[Your Name\] · Role focus: IT / Software · Language: English · Status: Draft v1, awaiting approval*

## 1. Overview

An interactive CV website where the visitor scrolls to "use" a realistic 3D smartphone. The phone wakes up, unlocks, and opens apps that each reveal one part of the CV. The goal is to show craft (3D, motion, front-end skill) while keeping the CV content fast to reach.

The concept from the prototype is **approved**. This PRD upgrades it to a more **realistic** look and feel and defines how we build it in phases.

## 2. Goals and non-goals

**Goals**

- Memorable first impression for recruiters and hiring managers in IT.
- Realistic phone: believable materials, lighting, reflections, and OS-style UI.
- Every CV section reachable in at most 2 interactions, even for impatient visitors.
- Works on desktop and mobile, with graceful fallback.

**Non-goals**

- No CMS or backend in v1.
- No copying of any real brand's logos, icons, or exact UI (we design a *generic modern flagship* phone to avoid trademark issues).
- No features outside this PRD without approval (see section 9).

## 3. Target users

| User | Need |
| --- | --- |
| Recruiter | Find skills, experience, and contact in under 30 seconds |
| Hiring manager / engineer | See real project quality and technical depth |
| Peer / client | Be impressed, remember the site |

## 4. Experience flow (scenes)

1. **Idle**: phone rests on a surface, screen off, soft reflections.
2. **Wake**: phone lifts and turns to the camera, screen turns on.
3. **Lock screen**: time, date, notification "Hi, I'm \[Name\] 👋".
4. **Home screen**: app grid, scroll or tap to open an app.
5. **Apps** (each opens with a zoom-from-icon animation):
   - **Profile** (Contacts): who I am, summary, location.
   - **Projects** (Gallery): case-study cards with stack tags and links.
   - **Experience** (Notes): work and education timeline.
   - **Skills** (Settings): toggles and levels.
   - **Contact** (Phone): email, LinkedIn, GitHub, Download CV.
6. **Outro**: phone returns to rest, call-to-action visible.

Always available: **Skip to Contact** button and a plain, scannable HTML version of the CV for accessibility and SEO.

## 5. What "more realistic" means (requirements)

- **Model**: detailed generic phone with rounded frame, camera module, buttons, speaker grille, and USB-C port.
- **Materials (PBR)**: metal frame, glass front and back with correct roughness, metalness, and clearcoat.
- **Lighting**: HDRI environment map, soft key light, contact shadow on the surface, subtle screen glow.
- **Screen**: real UI mapped onto the 3D screen (no crossfade swap), with correct perspective, glass reflection overlay, and slight bloom.
- **OS-style UI**: status bar, dynamic cutout, blur (frosted glass), spring-based animations, home indicator.
- **Camera work**: depth of field and gentle handheld-style drift, not static.
- **Motion feel**: smoothed scrolling and easing curves that feel physical.

## 6. Technical approach

| Area | Choice |
| --- | --- |
| Build | Vite + vanilla TypeScript (or React + React Three Fiber, decision in Phase 0) |
| 3D | Three.js, GLTF model (.glb, Draco compressed), HDRI environment |
| Screen mapping | CSS3DRenderer or live canvas/HTML texture on the screen mesh |
| Scroll and motion | GSAP + ScrollTrigger, Lenis for smooth scroll |
| Hosting | Vercel or Netlify (static) |
| Fallback | 2D phone layout if WebGL is unavailable or `prefers-reduced-motion` is on |

**Important constraint:** the quick prototype was published as a single self-contained page. A realistic build with a `.glb`, HDRI, and modules needs a proper project and hosting, and we will deliver it as a downloadable project plus a hosted preview where possible.

## 7. Phases

> **Working rule:** I complete **one phase at a time**, then **stop**, show the result with a checklist, and wait for your approval before starting the next phase. Phases are not started or merged without your go-ahead.

### Phase 0: Foundation and decisions

- Finalize stack (vanilla vs React Three Fiber), folder structure, and design tokens.
- Choose the phone model approach (see open questions).
- Draft the **English** content for all five apps (placeholder text you replace).
- Define performance budgets.

**Deliverable:** project skeleton, content outline, decisions log. **Exit criteria:** you approve the stack, content outline, and model approach.

### Phase 1: Realistic 3D phone and scene

- Load the phone model, set up PBR materials, HDRI, shadows, and contact surface.
- Idle-to-wake animation driven by scroll (basic).

**Deliverable:** a scene where the phone looks convincing and responds to scroll. **Exit criteria:** you approve the look of the phone, materials, and lighting.

### Phase 2: Live screen on the 3D phone

- Map the HTML/canvas UI onto the screen mesh, remove the crossfade.
- Build lock screen, home screen, status bar, and app-open transition.

**Deliverable:** seamless transition from 3D object to usable screen. **Exit criteria:** you approve screen quality, UI style, and transitions.

### Phase 3: Scroll choreography

- Full timeline with GSAP ScrollTrigger and Lenis: camera paths, depth of field, scene pacing.
- Tap-to-jump from home screen, "Skip to Contact".

**Deliverable:** the complete scroll story, with placeholder content. **Exit criteria:** you approve pacing and camera moves.

### Phase 4: App content and polish (English)

- Build the five apps with your real content, case-study cards, timeline, skill toggles, and contact actions.
- Downloadable CV (PDF) link.

**Deliverable:** all sections with final English copy. **Exit criteria:** you approve content, copy, and visual details.

### Phase 5: Mobile, performance, and accessibility

- Mobile layout and touch behavior, adaptive quality (pixel ratio, shadows).
- Lazy loading, model compression, loading screen.
- Reduced-motion and no-WebGL fallback, keyboard navigation, semantic HTML version for SEO.

**Deliverable:** stable experience on mid-range phones and laptops. **Exit criteria:** performance and accessibility targets met (section 8).

### Phase 6: QA, deployment, and handoff

- Cross-browser testing (Chrome, Safari, Firefox, Android Chrome, iOS Safari).
- SEO and social preview, analytics (optional), deploy, documentation on how to edit content.

**Deliverable:** live site and a short README. **Exit criteria:** you approve launch.

## 8. Success metrics

- First meaningful load under 3 s on a typical 4G connection (loading screen allowed for the 3D model).
- Total initial payload under 5 MB, model under 2 MB compressed.
- 60 fps on a modern laptop, 30+ fps on a mid-range phone.
- Lighthouse: Accessibility 90+, SEO 90+.
- Contact or CV download reachable in 2 interactions.

## 9. Parking lot: ideas needing your approval

None of these will be built unless you say yes.

| # | Idea | Effort | Risk |
| --- | --- | --- | --- |
| A | Subtle UI sound effects with a mute toggle | Low | Can annoy visitors |
| B | Gyroscope tilt of the phone on mobile | Low | iOS permission prompt |
| C | Dark/light mode toggled from the Settings app | Low | None |
| D | Easter eggs (Camera shows my photo, Calculator "years of experience") | Low | None |
| E | Lock screen wallpaper that changes with the visitor's time of day | Low | None |
| F | Deeper case-study pages opened from Projects | Medium | More content to write |
| G | Auto-generated short "loading" animation of the phone booting | Low | Slower perceived load |

## 10. Open questions

1. **Phone model:** build a custom generic model, or use a free/licensed `.glb` (needs license check)?
2. **Stack:** vanilla Three.js or React Three Fiber (do you prefer React)?
3. **Visual direction:** keep the playful palette (coral, pastel) on a realistic phone, or move to a more premium/neutral look?
4. **Hosting:** do you already have a domain and a preferred host?
5. **Content:** do you have a photo, CV PDF, and project links ready, or should I use placeholders until Phase 4?

## 11. Risks

- Realistic 3D can be heavy on low-end devices, mitigated by adaptive quality and a 2D fallback.
- Model licensing, mitigated by a custom or clearly licensed model.
- Scope creep, mitigated by the parking lot and phase approvals.
