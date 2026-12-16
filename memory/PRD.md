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
- 2026-12-15 (realism pass): CC0 Poly Haven PBR scans in /public/tex (marble_01, red_sandstone_wall, metal_plate, dark_wood, marble_tiles, water normals, moonlit_golf HDRI); world-space triplanar shader (three/pbr.js) with weathering (macro tone, rising damp, grime), lighter single-projection path on older devices (isOlderDevice); animated ripple water + falling-water shaders; carved relief normal maps (gul-dan spandrels, jali, dado, band). New ornament kit (scenes/shared/Ornaments.js): chhajja + brackets, lotus merlons, guldasta pinnacles, MughalDome (niched drum, lotus crowns, kalash), chhatris, fluted semi-dome hood, gilded chains. Red sandstone wings/galleries with white marble inlay; jali screens; carved Mughal columns; emerald carved doors with brass frames. Lobed 16-lobe fountain with ripples and spray; natural clumped cypresses + shrubs; garden borders; corner chhatris. Hall: 9.6 m walls under pointed vault (~13 m) with gilded ribs, ceiling roses, chandeliers/lanterns on chains; warm interior light shift. Camera: removed whip-pan at gateway→galleries and near look-targets at inner gate; zones widened to avoid pop-in. Closing section: "Coming soon" chapters removed; finished closing invitation card (message, names, promise, March 2027). Invitation overlay adds invitation message.

- 2026-12-16 (flicker fix — rendering lifecycle):
  - ROOT CAUSE (measured): drei `Sparkles` shader `0.05 / distanceToCenter - 0.1` emits Inf at the centre pixel of small/distant particles and negative alpha at sprite corners. The high tier renders into a HalfFloat HDR buffer, so these were stored raw; Bloom's mip-chain turned one bad pixel into NaN over the whole frame -> entire 3D scene blinked black (probe: NaN frame => lum 0, clean frame => lum ~50). Fixed at source (`scenes/shared/Sparkles.js` wrapper clamps strength to a finite 0..4) + `three/SanitizePass.js` (first composer pass, scrubs NaN/Inf before AO/Bloom/DOF). Triplanar shader made NaN-safe (no normalize(0), no w/0).
  - Scene graph built once per tier (`EntranceScene` memo + memoised world): overlay state (phase/scene/audio/frameloop/dpr) no longer re-renders the R3F tree (was 8+ full re-renders per short scroll, re-running Environment/PMREM each time).
  - DOF focus bound live to `focusTarget` (was a stale copy that jumped on every re-render). CameraRig runs first each frame (Zone/Sky/LightPool/reflector see this frame's camera).
  - LightPool: continuous hand-off (no lighting pops); Zone hysteresis 0.75 m; tree LOD hysteresis; moon shadow frustum snapped to shadow texels (no shimmer).
  - Canvas: no scroll measuring, resize debounced 120 ms; stage sized `100lvh` (mobile URL bar no longer clears the drawing buffer). Camera near 0.1 -> 0.2; plinth top plane polygon offset (z-fighting). Context loss: waits 6 s for restore (re-keys Environment) before fallback; listeners cleaned up.
  - Low tier: chandelier glass transmission -> translucent (avoids per-frame transmission re-render of the palace on phones). Sky sphere excluded from shadow passes.

- 2026-12-16 (interior marble + painted florals):
  - New polished ivory marble (`marbleIvory`/`marbleIvoryShade`, triplanar `polish` = no weathering, beige->cool-grey veins, roughness ~0.14) on the royal hall (walls, transverse arches, vault), gateway passage (inner door frame, both gates) and forecourt arcades (galleries + inner-gate flanking walls).
  - Hand-painted Mughal floral artwork (AI-painted, alpha-keyed, gold-leaf metal masks) in `/public/tex/paint_{tall,wide,border,roundel}[_metal].webp`; `scenes/shared/Painted.js` places them as instanced decals (6 mm proud + polygon offset): spandrel roundels, floral friezes (mirror-repeat, metre-true UVs), panels over arches on tall walls, tall panels on alternate piers, roundels + border under the vault on every transverse arch, passage jamb/pier panels.
  - Fountain courtyard (user photo: Rambagh Palace): ivory painted arcades with lamp-lit glowing rooms/jali (`nicheGlow`/`jaliGlow`, driven by "awaken"), small round bushes removed -> rounded clipped box-hedge parterres (1 instanced draw), sandstone bed kerbs + fountain step + stream kerbs -> white marble, warm lights along the water channels.
  - Exterior wings, approach and pathways keep red sandstone.

- 2026-12-16 (courtyard floors = grass & moss): user-supplied Poly Haven grass_bermuda_01 + moss_01 (their .blend files need Blender 4.x; the identical official glTF meshes were used, with the user's alpha masks merged) packed to `/public/models/grass_bermuda_01.glb` (350 KB) + `moss_01.glb` (233 KB), 1K WebP textures. `scenes/shared/Lawn.js`: per-area turf ground (metre UVs, polygon offset over the plinth plane) + plants merged into clusters, 2 instanced draws per area; moss gathers along edges. Applied to forecourt (either side of pool walk, replaces flat grass strips; pool walk now white marble) and fountain courtyard (garden beds between hedges, side strips, gate bands). Channels, kerbs and walkways stay stone. Density: desktop 0.42 m spacing x 22 plants, mobile 0.62 m x 12.

- 2026-12-16 (garden life): `three/wind.js` - one delta-time breeze clock (`<Wind/>` in EntranceScene) + GPU vertex sway (`addWind`) on lawn grass/moss and tree leaves (height-weighted, world-space phase, gusts, leaf flutter). `scenes/shared/Fireflies.js` - shader-driven drifting/blinking fireflies over the lawns (courtyard 140, forecourt 50; half on mobile), finite soft disc (bloom-safe), fade in with "awaken". Courtyard: dusty-pink/deep-red rose beds (2 instanced draws, per-instance colour) lining hedge faces that border walks; white-marble stepping-stone paths central walk -> lamp stand -> side fountain -> arcade (hedge cells opened, lawn kept clear); forecourt: stepping path across each lawn at the pool midpoint.

- 2026-12-16 (fix: white floor over water): plinth-top polygon offset (added in flicker fix) out-ranked water/lawn surfaces at grazing angles. Removed all floor/lawn offsets; plinth block top lowered 2 cm under the floor plane instead (no shared depth). Paint-decal offset softened to -0.5/-1 (decals are 6 mm proud).

## Known limitations
- Geometry is procedural (not scanned/photogrammetry assets); photoreal fidelity limited by mobile performance budget.
- Sound effect cues (ignition/door/water) are synthesized ambience; not individually verified audibly.

## Backlog
- Open review points: doors only open on scroll (not during auto intro); reduced-motion path for the camera journey; fallback (no-WebGL) page lacks invitation message and sound control.
- P1: Event details cards (Nikah/Walima venue & time), RSVP (backend + DB).
- P2: Venue navigation/map, custom music upload, gyroscope parallax, higher-fidelity hero textures.
