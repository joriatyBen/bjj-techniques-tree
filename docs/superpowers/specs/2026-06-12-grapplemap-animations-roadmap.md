# GrappleMap Animations — Next-Steps Roadmap

**Date:** 2026-06-12
**Status:** Planning / backlog
**Context:** Follows the implemented feature (spec + plan: `2026-06-12-grapplemap-animations-design.md`, `../plans/2026-06-12-grapplemap-animations.md`). Branch `grapplemap-animations`.

## Where we are now

- Live WebGL stick-figure animations render inside the technique modal, with a ↻ button to re-roll a random matching transition. Built from GrappleMap data (`src/data/grapplemap.json`, 1485 transitions).
- Technique → animation mapping is a curated file (`src/data/grapplemapMapping.js`) seeded from an auto-draft that matches on transition + endpoint-position tags.
- **Coverage: 72 of 180 leaf techniques** have at least one animation. 108 show "No animation available yet."
- Image builds and runs (deterministic `docker build`, verified end-to-end). Two pre-deploy items still open (see below).

### Known quality gaps
- **108 techniques have no GrappleMap match**, because GrappleMap genuinely lacks them: De La Riva, Lasso, Spider-specific, X/Z sub-variants beyond the basics, most named takedowns/judo throws, gi-specific techniques (GrappleMap models no gi at all), and many leglocks.
- **A handful of pools are too broad.** Sub-variants inherit their parent's whole pool because a short tag is a substring of the longer name: Deep Half Guard (195) and Sitting Half Guard (171) pull the entire `half_guard` pool; Turtle Attacks/Escapes (141) and Butterfly Guard Pass (146) draw from hub positions with many transitions.

---

## Track 0 — Pre-deploy follow-ups (small, do first)

1. **Asset compression.** Babylon (5 MB) + data (8 MB) are served uncompressed → ~13 MB on first technique open (~3.4 MB gzipped). Either:
   - add a `gzip on; gzip_types application/javascript application/json; gzip_min_length 1024;` block to `nginx.conf`, **or**
   - enable a Traefik compression middleware at the ingress (preferred if TLS/ingress already centralizes concerns).
2. **Shrink `grapplemap.json`.** Coordinates are full-precision floats. Rounding to 3–4 decimals in `trimData` is visually lossless and should cut the file substantially (lower transfer + parse time). One-line change in `scripts/transform.js` + regenerate.
3. **Branch/merge decision.** `docker build` packages the current checkout and the Makefile pushes `:latest`. Merge `grapplemap-animations` → `master` before `make all`, or knowingly build from the branch.

---

## Track 1 — Improve coverage from existing GrappleMap data (cheap)

1. **Curation pass on broad pools.** Hand-edit `grapplemapMapping.js` to point over-broad sub-variants at specific transitions (e.g. Deep Half → the `deep_half`-tagged transitions only, not all `half_guard`). The matcher already supports per-technique override; this is pure data editing, no code.
2. **Stopword-aware draft, take 2.** The draft matcher could be refined to prefer the most specific matching tag and suppress generic ones (`guard`, `pass`, `control`) — raising precision of the *draft* so less hand-curation is needed. Optional; the manual override already covers correctness.
3. **Caption the transition.** Show the GrappleMap transition name under the viewer so the user knows which variation is playing (the data already carries `name`). Small `TechniqueViewer` change; makes curation/QA far easier.

---

## Track 2 — Author new GrappleMap transitions for missing techniques (medium)

For techniques that *fit* GrappleMap's no-gi stick-figure model but aren't in the DB yet (e.g. De La Riva entries, specific takedowns), author them in GrappleMap itself so they flow through the existing WebGL pipeline with zero app changes.

- Use the GrappleMap editor (web editor manual: GrappleMap `doc/web-editor.md`; native editor: `doc/native-editor.md`) to add positions/transitions, tag them, and save into `GrappleMap.txt`.
- Re-run `scripts/gen-grapplemap-data.sh` to regenerate `grapplemap.json` + draft, then map the new transition IDs in `grapplemapMapping.js`.
- **Caveat — ID stability:** `dbtojs` assigns transition IDs by order in `GrappleMap.txt`. Appending new transitions is safe (existing IDs unchanged); reordering/inserting shifts IDs and would break the curated mapping. Prefer appending. A future hardening step: key the mapping on a stable field (e.g. transition name or a hash) instead of the positional ID.
- Effort is per-technique animation authoring (manual keyframing). Realistic for a prioritized subset, not all 108.

---

## Track 3 — Custom media (GIF / MP4 / image) for techniques GrappleMap won't cover (larger)

Some techniques will never fit GrappleMap (gi techniques, or anything the maintainer won't model). For these, support a **second media type** so a technique can point at a hand-made or recorded clip instead of a GrappleMap transition.

### Mapping schema evolution
Today an entry is `name -> number[]` (transition IDs). Extend to a tagged union so an entry can also be a media asset:

```js
export default {
  // existing GrappleMap form (unchanged, back-compatible):
  "Armbar": [123, 456],
  // new custom-media form:
  "De La Riva Guard": { media: [
    { type: "gif",   src: "/media/de-la-riva-1.gif" },
    { type: "video", src: "/media/de-la-riva-2.mp4", poster: "/media/de-la-riva-2.jpg" },
  ]},
};
```
`getPool`/`pickRandom`/`pickReload` already abstract "a pool of items"; generalize them from `number[]` to a discriminated list so the random/reload logic is reused unchanged.

### Viewer changes
`TechniqueViewer` branches on the selected item's type:
- `transition` (number) → current Babylon player path.
- `gif`/image → `<img>`.
- `video` → `<video autoplay loop muted playsinline controls>`.
The ↻ button re-rolls across the mixed pool exactly as today.

### Asset pipeline
- Store clips under `public/media/` (served statically by nginx) or an object store/CDN referenced by absolute URL.
- Keep them small (short loops, optimized GIF or — preferred — muted MP4/WebM, which are far smaller than GIF). Document target sizes.
- **Sourcing & rights:** only use clips we have the right to redistribute (self-recorded, or properly licensed). Public-domain GrappleMap content has no such constraint; recorded instructional footage does. Capture license/source per asset.

### How to create the clips
Options, in rough order of effort:
1. **Render from GrappleMap** for near-misses — script a match/sequence and use GrappleMap's `makevideo`/`movie.sh` (GrappleMap `scripts/`) to produce an MP4, then embed as custom media. Bridges Track 2 and Track 3.
2. **Self-recorded** short technique loops (phone + tripod), trimmed to a 3–6 s loop.
3. **Hand-authored** 2D animations / annotated stills.

---

## Track 4 — UX & data hardening (ongoing)

- Optional small controls (pause, slower/faster) if users want to study a frame.
- A subtle "source: GrappleMap (public domain)" credit when showing GrappleMap content.
- CI step (or documented cadence) to regenerate `grapplemap.json` when pulling newer GrappleMap data; assert the curated mapping's referenced IDs still resolve (catch ID drift from Track 2).
- Consider lazy-loading per-technique data slices instead of one 8 MB blob if coverage/file size grows a lot.

---

## Suggested order

1. Track 0 (compression + shrink + merge) — unblock a good deploy.
2. Track 1 (curation pass + caption) — quick precision/coverage wins from data already present.
3. Track 2 (author high-priority missing techniques in GrappleMap) — prioritize a shortlist.
4. Track 3 (custom-media support) — build the schema + viewer changes once, then fill in clips for the gi/never-in-GrappleMap long tail.

## Open questions for the maintainer

- Which missing techniques matter most? (Pick a shortlist to drive Tracks 2/3 rather than chasing all 108.)
- For custom media: GIF vs MP4/WebM, and where do assets live (in-repo `public/media` vs object store/CDN)?
- Is broad-but-relevant acceptable for sub-variants (less curation), or do you want tight precision everywhere (more curation)?
- Should the mapping key move off positional transition IDs to a stable identifier before we start authoring new GrappleMap content?
