# GrappleMap Animations in bjj-techniques — Design

**Date:** 2026-06-12
**Status:** Approved (design); pending spec review

## Goal

When a user clicks a technique in the bjj-techniques tree, show a live animated
stick-figure demonstration of that technique inside the existing description
modal. The animation is rendered in the browser (WebGL) from
[GrappleMap](https://github.com/Eelis/GrappleMap) data. A small reload button
plays another randomly chosen matching animation.

## Background

- **bjj-techniques** (`/home/ben/devcorner/bjj-techniques`) is a React 19 + Vite
  app. Techniques live in a tree (`src/data/techniques.js`, ~215 leaf names).
  Clicking a node sets `selectedNode` and opens a description modal
  (`src/App.jsx:303-360`) showing the name, belt badge, and a text description.
- **GrappleMap** (`/home/ben/devcorner/GrappleMap/GrappleMap`) stores ~919
  tagged positions/transitions in `GrappleMap.txt` as custom-encoded joint
  coordinates. It renders stick figures in-browser via Babylon.js (`src/gm.js`)
  using data produced by the C++ tool `dbtojs` (emits `transitions.js` with
  global `nodes`, `transitions`, `tags` arrays). It is public domain.

## Decisions (from brainstorming)

1. **Rendering:** live WebGL embed (reuse GrappleMap's Babylon renderer), not
   pre-rendered GIF/MP4 and not an iframe to eel.is.
2. **On click:** play ONE transition chosen at random from the technique's pool;
   a ↻ reload button re-rolls to another random transition from the same pool.
   No gallery/list UI.
3. **Mapping:** a fully curated mapping file (technique name → GrappleMap
   transition IDs) is the source of truth. It will be **bootstrapped** with an
   auto-generated draft (name → tag matches) to avoid writing all ~215 entries
   by hand; the human curates from there.
4. **Data acquisition:** build GrappleMap's canonical `dbtojs` tool locally
   (using the repo's existing `scripts/apt-install-devtools.sh` + SCons build),
   run it on `GrappleMap.txt`, and transform its output into a trimmed JSON
   asset. Reproducible; no external runtime dependency.

## Architecture

New artifacts in the bjj-techniques repo:

| Artifact | Purpose |
|---|---|
| `src/data/grapplemap.json` | Animation data: transitions (id, name, tags, frames of joint coordinates) and the position coordinates they reference. Generated once; lazy-loaded at runtime on first viewer open. |
| `src/data/grapplemapMapping.js` | **Source of truth.** `{ "<technique name>": [<transition id>, ...] }`. Hand-curated, bootstrapped from a draft. |
| `src/grapplemap/player.js` | Rendering core ported from GrappleMap `gm.js`: Babylon scene/engine setup, stick-figure mesh construction (`cylinder`/`animatedCylinder`/`animated_player_from_array`/`animated_position_from_array`), joint index constants, and frame interpolation (`interpolate`/`interpolate_position`). Graph/search/pathfinding code is NOT ported. Exposes a small imperative API: `createPlayer(canvas)`, `player.play(transition)`, `player.dispose()`. |
| `src/TechniqueViewer.jsx` | React component owning the canvas + Babylon lifecycle, random selection, reload button, and fallback states. |
| `scripts/gen-grapplemap-data.mjs` | Node script: reads `dbtojs` output, trims to needed fields, writes `src/data/grapplemap.json`, and emits a draft `grapplemapMapping.draft.js` by matching each technique name to GrappleMap tags. |
| `scripts/gen-grapplemap-data.sh` | Documented wrapper: builds `dbtojs` in the GrappleMap repo, runs it, then runs the `.mjs` step. One-time / on GrappleMap updates. |

Dependency: `babylonjs` (legacy namespace npm package, version pinned to one
that still supports the deprecated `Mesh.CreateRibbon`/`Mesh.CreateLines` APIs
that `gm.js` uses). Fallback: vendor the exact `babylon.js` shipped in the
GrappleMap repo if the npm package's API has diverged.

## Data model

`grapplemap.json` (shape, trimmed from `dbtojs` output):

```jsonc
{
  "positions": [
    { "id": 0, "coords": [[/* player 0: 18 joints × [x,y,z] */], [/* player 1 */]] }
  ],
  "transitions": [
    {
      "id": 12,
      "name": "butterfly sweep",
      "tags": ["butterfly", "bottom_seated", "sweep"],
      "from": 0,            // position id
      "to": 5,              // position id
      "frames": [ [[...],[...]], ... ]   // each frame: [player0 joints, player1 joints]
    }
  ]
}
```

`grapplemapMapping.js`:

```js
// Technique name (matches techniques.js `n` field) → GrappleMap transition IDs.
// Source of truth, hand-curated. Empty / missing = no animation yet.
export default {
  "Butterfly Guard": [12, 88, 140],
  "Half Guard": [45, 78],
  // ...
};
```

Keyed by technique **name** (`nd.n`), consistent with how `descriptions.js` is
keyed. Known limitation: duplicate leaf names in the tree (e.g. "Standard")
share one mapping entry — acceptable for v1; a path-qualified key can be added
later if collisions matter in practice.

## Data flow

```
click node (existing) → modal opens with selectedNode
  → <TechniqueViewer techniqueName={nd.n} />
      → lazy import('./data/grapplemap.json')   // cached module-level after first load
      → pool = mapping[techniqueName] ?? []
      → pool.length === 0  → render "No animation available yet."
      → else:
          → pick random id from pool  → look up transition in grapplemap.json
          → createPlayer(canvas); player.play(transition)   // loops frames
      → ↻ click → pick a *different* random id (if pool.length > 1) → player.play(next)
  → modal close → player.dispose(); engine torn down
```

## Component behavior: TechniqueViewer

- Props: `techniqueName: string`.
- On mount / when `techniqueName` changes: resolve pool, reset to a random pick.
- Renders:
  - empty pool → small muted "No animation available yet." block (no canvas).
  - otherwise → `<canvas>` + a ↻ reload button (and optionally the GrappleMap
    transition name as a caption).
- Reload: re-roll random id; if `pool.length > 1`, guarantee it differs from the
  current id.
- Lazy data load shows a brief "Loading…" state; load failure shows an error
  message rather than a broken canvas.
- Cleanup: dispose Babylon engine and free the canvas on unmount.

## Integration into App.jsx

Inside the existing `selectedNode` modal block (`App.jsx:303-360`), insert
`<TechniqueViewer techniqueName={nd.n} />` above the description paragraph. The
modal `maxWidth` may be widened (e.g. 420 → ~520) to fit the canvas. No changes
to tree rendering, routing, or state beyond reusing `selectedNode`.

## Error handling

| Condition | Behavior |
|---|---|
| Technique has no/empty mapping | "No animation available yet." (expected for most buttons initially) |
| `grapplemap.json` fails to load | Error message in the viewer area; rest of modal (description) still works |
| WebGL unavailable / Babylon init throws | Caught; fallback message shown; no crash |
| Transition id in mapping not found in data | Skip it; if pool becomes empty, fall back to the no-animation message |

## Testing strategy

Pure logic is unit-tested; WebGL rendering is verified manually.

- **Unit (Vitest):**
  - mapping lookup: known name → expected ids; missing name → `[]`.
  - random pick: with an injected RNG, returns an element of the pool; reload
    with `pool.length > 1` returns a different id.
  - frame interpolation (`interpolate`/`interpolate_position` port): matches
    expected values for known inputs (ported behavior verified against `gm.js`).
- **Manual / visual:**
  - open modal for a mapped technique → stick figures animate smoothly.
  - ↻ changes the animation.
  - unmapped technique → fallback message.
  - close modal → no console errors, engine disposed.
- **Babylon compatibility spike (do first):** render one hard-coded transition
  end-to-end to confirm the pinned `babylonjs` package supports the legacy APIs
  before building the rest.

## Out of scope (YAGNI for v1)

- Gallery/list of all matches, scrubbing, rotation controls, player-color
  selection, mirror — the GrappleMap site has these; not needed here.
- Pre-rendered GIF/MP4 export.
- Automatic (non-curated) name→tag matching at runtime (used only to bootstrap
  the draft offline).
- Path-qualified mapping keys for duplicate names.

## Build / regeneration

`scripts/gen-grapplemap-data.sh`:
1. (once) run GrappleMap's `scripts/apt-install-devtools.sh` to get build deps.
2. build `dbtojs` in the GrappleMap repo via SCons.
3. run `dbtojs` on `GrappleMap.txt` to produce `transitions.js`.
4. run `scripts/gen-grapplemap-data.mjs` to emit `src/data/grapplemap.json` and
   `src/data/grapplemapMapping.draft.js`.

The committed `grapplemap.json` and curated `grapplemapMapping.js` are checked
in; the script is only re-run when pulling newer GrappleMap data.

## Open risks

1. **Babylon legacy API support** — main risk; mitigated by the early spike and
   the vendor-the-repo's-babylon.js fallback.
2. **`grapplemap.json` size** — potentially a few MB. Mitigated by lazy-loading
   (not in the initial bundle) and trimming unused fields; can further restrict
   to referenced transitions if needed.
3. **Mapping curation effort** — reduced by the auto-generated draft; coverage
   grows incrementally and missing entries degrade gracefully.
