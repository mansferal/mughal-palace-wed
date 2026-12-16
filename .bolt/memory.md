# Project memory

## Product intent & audience

- Interactive 3D walkthrough of a Mughal-style palace (exterior, garden, courtyard, entrance arch, corridor, royal hall) rendered in the browser; likely web/mobile visitors exploring the scene.
- Has narrative "story scenes", camera navigation, ambient audio — an experiential/tour-style app, not a game with mechanics.

## Brand personality & voice

- Regal, serene, hand-crafted: polished ivory marble, gold accents, traditional Mughal floral art (roses, tulips, irises; muted emerald, dusty pink, deep red, pale blue).
- Exterior identity stays red sandstone; interior is bright, clean, luxurious.

## Visual design & UX direction

- Interior: polished ivory-white marble with grey veining; beige "weathering" tint removed; higher reflectivity; brighter glossier wall variant for corridor walls and column shafts.
- Floral artwork generated procedurally on canvas at load time: symmetrical stem sprays, fine gold outlines, double gold frames, corner rosettes, subtle relief so gold catches light — avoid wallpaper-style repeats.
- Placement patterns: alternating decorated/plain wall panels, flowering vine friezes above arches, vase arrangements in wall niches, restrained top border, botanical inlays with gold borders on cross-arch piers, floral band following entrance inner arch curve and inner jambs.
- Lighting: corridor lights warm white (not orange) so marble reads ivory; night-time mood preserved.
- Keep mobile performance: new art reuses the existing panel/mapped-surface system; avoid heavy geometry additions.
- Exterior (garden, courtyard, sandstone borders) materials intentionally unchanged.

## Decisions, constraints & rationale

- Never modify existing geometry, story scenes, camera, audio, or navigation — recent work was materials/surface decoration only (explicit preservation rule).
- Fixed bugs to remember: arch band vertex stride was 8 floats for 2 vertices; some facade panels were buried inside walls/jambs (moved to corridor-facing side of inner arch); pillar inlays clipped column capitals (proportions corrected).
- Dependency installs may not survive session resets — reinstall before building if build fails.
- Verify changed files after session resets before rebuilding; production build must pass before handoff.
- User cannot be assumed to have verified visuals; ask for spot-specific feedback (panel placement, motif density) since 3D preview isn't available in the working environment.

## Open questions & assumptions

- Assume traditional Mughal floral style is the desired direction for all interior decoration (not confirmed explicitly).
- Whether panel density/placement is visually correct is unverified — pending user review of the preview.
- No `.bolt/prompt` present yet; no explicit global user instructions recorded.