# Performance Budget

## Targets (from PRD section 8)

- First meaningful load under 3 s on a typical 4G connection.
- Total initial payload under 5 MB.
- 3D model under 2 MB compressed.
- 60 fps on a modern laptop.
- 30+ fps on a mid-range phone.
- Lighthouse Accessibility 90+.
- Lighthouse SEO 90+.
- Contact or CV download reachable in 2 interactions.

## Levers

- Device pixel ratio capped at 2.
- Shadow map resolution at most 1024.
- Depth of field disabled on mobile and on low frame rate.
- Environment map at most 1k.
- Phone geometry procedural, no texture atlas larger than 1024.
- App UI is DOM, not a texture, so text costs no GPU memory.
- Phone body text at least 14px equivalent; reader panel at least 17px on desktop.
