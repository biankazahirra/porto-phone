# Performance Budget

## Targets (PRD v2 section 11)

- Initial payload under 2 MB, no model files.
- 60 fps on a modern laptop.
- 30+ fps on a mid-range phone.
- Lighthouse Accessibility 90+.
- Lighthouse SEO 90+.
- Contact or CV download reachable in 2 interactions.

## Levers

- Device pixel ratio capped at 2.
- Procedural geometry only; no `.glb`, no texture atlas.
- Layer count 7 to 9; edge lines share one material per accent.
- Labels are DOM, not 3D text.
- Panel body text at least 17px desktop, 15px mobile.
- Mobile renders the device at 0.5 scale and hides inactive labels.
