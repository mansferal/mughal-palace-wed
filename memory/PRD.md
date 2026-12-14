# PRD — Darbar-e-Noor (Shahroz & Afreen Royal Wedding Invitation)

## Original problem statement
Build Stage 1 of a premium cinematic 3D wedding invitation website for Shahroz Ali Arifi and Afreen Perween. Mughal royal palace experience, not a conventional wedding website. Tech: React, Three.js with React Three Fiber, Drei, GSAP, Tailwind. Visual: photorealistic Mughal palace entrance — monumental symmetrical Mughal arches, intricately carved ivory marble, large antique-gold palace doors, emerald-green floral decorations, hanging lanterns, warm golden lighting, marble flooring, subtle floating golden particles. Opening animation: dark emerald screen → reveal illuminated entrance → golden doors open → camera moves slowly towards the entrance → title (SHAHROZ ALI ARIFI / WEDS / AFREEN PERWEEN) → subtle scroll indicator. Interactions: mouse/touch camera, smooth transitions, scroll-based architecture for future scenes, background audio toggle (initially muted), skip intro. Mobile: prioritise Android, optimise for mobile GPUs, compressed textures / low poly, WebGL fallback, low memory. Build only the opening entrance; genuinely 3D; modular for future corridors, Islamic storytelling, event invitations, RSVP, venue navigation. Deliver a working preview before next stage.

User choices: groom name "SHAHROZ ALI ARIFI"; ambient music generated in-browser; add a date line (placeholder until provided).

## Architecture
- Frontend only (React 19 + R3F 9 + Drei 10 + three 0.170 + GSAP + framer-motion + Lenis + postprocessing). Backend untouched.
- `src/experience/` — store (mutable shared state), device (WebGL detect, quality tier, `?q=low|high` override), audio (Web Audio drone + plucks), config (couple text, chapters registry), useIntroTimeline (GSAP), useSmoothScroll (Lenis → scroll progress).
- `src/three/` — procedural geometry (cusped Mughal arches, onion domes, lathes), canvas textures (marble, inlay floor, jaali, calligraphy band, pietra-dura dado), shared materials.
- `src/scenes/entrance/` — Facade, Wings (minarets + dome), Doors (+ interior hall), Lanterns, Florals (instanced), Ground (reflector on high tier), Atmosphere (lights/env/sparkles/stars), CameraRig, EntranceScene (Canvas).
- `src/components/overlay/` — TopBar, IntroCurtain, TitleReveal, ScrollIndicator, ChapterTeaser (chapter list + marquee), WebGLFallback, SceneBoundary.

## Implemented (2026-12-14)
- Fully 3D procedural palace entrance, 9-second intro timeline, door opening, camera dolly, masked line title reveal, date placeholder.
- Pointer/touch parallax, Lenis scroll that flies the camera through the doors into a golden whiteout → Chapter II teaser.
- Audio toggle (muted by default), skip intro, replay, quality tiers (mobile: no bloom/reflections, lower DPR, fewer particles/lights), PerformanceMonitor DPR drop, WebGL fallback + context-loss fallback.
- Favicon/monogram SVG, page title/meta.

## Placeholders
- `[ Wedding Date ]` in `src/experience/config.js` (dateLine).

## Backlog
- P0: Real wedding date/venue text.
- P1: Stage 2 palace corridors scene; Islamic storytelling chapter; event invitation cards.
- P2: RSVP (backend + DB), venue navigation/map, custom music upload, gyroscope parallax on phones.
