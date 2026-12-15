# PRD — Darbar-e-Noor (Shahroz & Afreen Royal Wedding Invitation)

## Original problem statement
Build Stage 1 of a premium cinematic 3D wedding invitation website for Shahroz Ali Arifi and Afreen Perween. Mughal royal palace experience, not a conventional wedding website. Tech: React, Three.js with React Three Fiber, Drei, GSAP, Tailwind. Visual: photorealistic Mughal palace entrance — monumental symmetrical Mughal arches, intricately carved ivory marble, large antique-gold palace doors, emerald-green floral decorations, hanging lanterns, warm golden lighting, marble flooring, subtle floating golden particles. Opening animation, mouse/touch camera, scroll architecture, muted audio toggle, skip intro, Android-first mobile optimisation, WebGL fallback. Genuinely 3D; modular for future stages.

Upgrade request: upgrade the existing website (do not rebuild), continuous walkthrough from entrance into corridor/courtyard, richer architecture/environment, real typography, mobile optimisation, QC.

Latest request — "THE PALACE OF TWO LIGHTS": seven connected scenes told only through architecture, light, water and objects (NO humans, silhouettes, faces, animals, birds or any living creatures; no fabricated religious quotations):
1. The First Light — opens on deep indigo night sky with a delicate crescent moon above symmetrical palace rooflines/domes and a distant amber-lit gateway; a lantern ignites and reveals the architecture.
2. The Two Paths — symmetrical illuminated corridors converge on a common courtyard.
3. The Golden Key — a floating ornate gold key leaves a marble pedestal and unlocks a massive carved door.
4. Two Waters, One Destination — opposite streams merge into a central marble fountain.
5. The Sacred Covenant — ivory parchment on an ornate gold stand with two illuminated seals; Nikah as a sacred covenant.
6. The Palace Awakens — lanterns ignite in sequence, chandeliers, fountains, grand wedding hall.
7. The Royal Invitation — emerald invitation inside a magnificent golden arch:
   SHAHROZ ALI ARIFI & AFREEN PERWEEN — A PROMISE. A COVENANT. A LIFETIME. — March 2027

User choices: groom name "SHAHROZ ALI ARIFI"; soft ambient music generated in-browser; date line "March 2027".

## Architecture
- Frontend only (React 19 + R3F + Drei + three + GSAP/ScrollTrigger + framer-motion + Lenis + postprocessing). Backend untouched.
- `src/experience/` — store, device (quality tiers, `?q=low|high`, `?ao=0`), audio, config (couple text, SCENES/JOURNEY), journey.js (camera path + `computeStory` → scene index & per-object activation gates driven by scroll), useIntroTimeline, useSmoothScroll.
- `src/three/` — procedural geometry, canvas textures, shared materials.
- `src/scenes/shared/` — Sky (indigo sky, crescent, stars), Zone, LightPool, Arcade, Chandelier, Fountain.
- `src/scenes/entrance/` — Facade, Wings, Doors, Lanterns, Florals, Ground, Atmosphere (moonlit), CameraRig (journey path, portrait offset, DOF focus), EntranceScene.
- `src/scenes/forecourt/Forecourt.js` — reflecting pool, two galleries, golden key + pedestal, carved door.
- `src/scenes/corridor/`, `src/scenes/courtyard/` — corridor, courtyard with merging streams, fountain, covenant, wedding hall.
- `src/scenes/story/StoryObjects.js` — Covenant stand (parchment + two seals), InvitationArch.
- `src/components/overlay/` — TopBar (skip intro / skip to invitation / replay / sound), IntroCurtain, TitleReveal (opening sky title + final invitation), ScrollIndicator, JourneyHUD (scene captions + rail), ChapterTeaser, WebGLFallback, SceneBoundary.

## Implemented
- 2026-12-14: Stage 1 3D entrance, intro, audio toggle, skip, quality tiers, fallback.
- 2026-12-14: Continuous walkthrough — corridor, courtyard, chandeliers, fountains, journey HUD.
- 2026-12-15: Seven-scene "Palace of Two Lights" story: sky-first opening with crescent, lantern ignition, two galleries, golden key + door, merging streams, covenant stand, sequential palace awakening, golden-arch invitation with final text + March 2027; skip-to-invitation; high-tier black-frame bug fixed (mirror floor excluded from shadow pass); DOF softened; invitation scrim only when shown.

## Known limitations
- Geometry is procedural (not scanned/photogrammetry assets); photoreal fidelity limited by mobile performance budget.
- Sound effect cues (ignition/door/water) are synthesized ambience; not individually verified audibly.

## Backlog
- P1: Event details cards (Nikah/Walima venue & time), RSVP (backend + DB).
- P2: Venue navigation/map, custom music upload, gyroscope parallax, higher-fidelity hero textures.
