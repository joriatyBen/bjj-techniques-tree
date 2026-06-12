# GrappleMap Animations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a live, WebGL-rendered GrappleMap stick-figure animation inside the technique description modal, with a reload button that re-rolls another random matching animation.

**Architecture:** A one-time offline step builds GrappleMap's C++ `dbtojs` converter, runs it on `GrappleMap.txt`, and transforms the output into a trimmed `src/data/grapplemap.json`. At runtime, a `<TechniqueViewer>` React component (rendered in the existing modal) looks up the clicked technique in a hand-curated `grapplemapMapping.js`, picks a random transition ID from its pool, lazy-loads the data, and plays the frames in a Babylon.js scene ported from GrappleMap's `gm.js`. A ↻ button re-rolls.

**Tech Stack:** React 19, Vite 6, Vitest (added here) + jsdom, `babylonjs` (legacy namespace package), Node ESM script for data generation, GrappleMap C++ toolchain (SCons + Boost) for the one-time `dbtojs` build.

**Repo paths used below:**
- bjj app repo: `/home/ben/devcorner/bjj-techniques` (cwd for all `npm`/`git` commands)
- GrappleMap repo: `/home/ben/devcorner/GrappleMap/GrappleMap`

---

## File Structure

| File | Responsibility |
|---|---|
| `package.json` | Add `vitest`, `jsdom`, `babylonjs` deps + `test` script |
| `vite.config.js` | Add Vitest config (jsdom env) |
| `scripts/gen-grapplemap-data.sh` | One-time wrapper: build+run `dbtojs`, then run the transform |
| `scripts/gen-grapplemap-data.mjs` | Pure transform: `transitions.js` → `grapplemap.json` + draft mapping |
| `scripts/transform.js` | Pure, testable transform functions used by the `.mjs` script |
| `scripts/transform.test.js` | Unit tests for the transform |
| `src/data/grapplemap.json` | Generated animation data (lazy-loaded at runtime) |
| `src/data/grapplemapMapping.js` | Curated technique-name → transition-id map (source of truth) |
| `src/grapplemap/selection.js` | Pure pool lookup + random/reload pick logic |
| `src/grapplemap/selection.test.js` | Unit tests for selection logic |
| `src/grapplemap/player.js` | Babylon scene + stick-figure rendering ported from `gm.js` |
| `src/TechniqueViewer.jsx` | React component: lifecycle, reload button, fallbacks |
| `src/App.jsx` | Insert `<TechniqueViewer>` into the existing modal (lines ~340-345) |

---

## Task 1: Add Vitest tooling

**Files:**
- Modify: `package.json`
- Modify: `vite.config.js`
- Test: `src/smoke.test.js` (temporary)

- [ ] **Step 1: Install dev dependencies**

Run (cwd `/home/ben/devcorner/bjj-techniques`):
```bash
npm install -D vitest jsdom
npm install babylonjs@6.49.0
```
Note: `babylonjs@6.x` is the legacy namespace build that still exposes `BABYLON.Mesh.CreateRibbon`, `BABYLON.Mesh.CreateLines`, `BABYLON.Mesh.CreateSphere` used by the ported renderer. If a later step finds an API gap, fall back to vendoring `/home/ben/devcorner/GrappleMap/GrappleMap/src/babylon.js` (if present) or the matching upstream release.

- [ ] **Step 2: Add the test script to package.json**

In `package.json`, add to the `"scripts"` object:
```json
    "test": "vitest run",
    "test:watch": "vitest"
```

- [ ] **Step 3: Configure Vitest in vite.config.js**

Replace `vite.config.js` with:
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
  },
});
```

- [ ] **Step 4: Write a temporary smoke test**

Create `src/smoke.test.js`:
```js
import { test, expect } from "vitest";

test("vitest runs", () => {
  expect(1 + 1).toBe(2);
});
```

- [ ] **Step 5: Run it to verify the toolchain works**

Run: `npm test`
Expected: PASS, 1 test passed.

- [ ] **Step 6: Remove the smoke test and commit**

```bash
rm src/smoke.test.js
git add package.json package-lock.json vite.config.js
git commit -m "chore: add vitest + babylonjs deps"
```

---

## Task 2: Data transform (pure functions, TDD)

This task builds the pure transform that turns `dbtojs`'s `transitions.js` globals (`nodes`, `transitions`, `tags`) into the trimmed `grapplemap.json` shape and a draft mapping. The actual data generation (running the C++ tool) happens in Task 3.

**Files:**
- Create: `scripts/transform.js`
- Test: `scripts/transform.test.js`

- [ ] **Step 1: Write failing tests for `trimData`**

Create `scripts/transform.test.js`:
```js
import { test, expect } from "vitest";
import { trimData, draftMapping } from "./transform.js";

// dbtojs emits v3(x,y,z); in our Node eval harness v3 returns [x,y,z].
const nodes = [
  { id: 0, position: [[[0, 0, 0]], [[1, 0, 0]]], tags: ["butterfly"] },
  { id: 1, position: [[[0, 1, 0]], [[1, 1, 0]]], tags: ["mount"] },
];
const transitions = [
  {
    id: 12, from: { node: 0 }, to: { node: 1 },
    description: ["butterfly sweep", "more text"],
    tags: ["butterfly", "sweep"],
    frames: [[[[0, 0, 0]], [[1, 0, 0]]], [[[0, 1, 0]], [[1, 1, 0]]]],
  },
];

test("trimData keeps ids, name (first description line), tags, frames, endpoints", () => {
  const out = trimData(nodes, transitions);
  expect(out.transitions).toHaveLength(1);
  const t = out.transitions[0];
  expect(t.id).toBe(12);
  expect(t.name).toBe("butterfly sweep");
  expect(t.tags).toEqual(["butterfly", "sweep"]);
  expect(t.from).toBe(0);
  expect(t.to).toBe(1);
  expect(t.frames).toHaveLength(2);
  expect(t.frames[0]).toEqual([[[0, 0, 0]], [[1, 0, 0]]]);
});

test("trimData keeps positions keyed by id", () => {
  const out = trimData(nodes, transitions);
  expect(out.positions).toHaveLength(2);
  expect(out.positions[1]).toEqual({ id: 1, coords: [[[0, 1, 0]], [[1, 1, 0]]] });
});

test("draftMapping matches technique names to transitions sharing a slugified tag", () => {
  const data = trimData(nodes, transitions);
  const map = draftMapping(["Butterfly Guard", "Mount", "Nonexistent"], data);
  expect(map["Butterfly Guard"]).toEqual([12]); // tag "butterfly"
  expect(map["Mount"]).toEqual([]);             // no transition tagged "mount"
  expect(map["Nonexistent"]).toEqual([]);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test -- transform`
Expected: FAIL — "Failed to resolve import './transform.js'".

- [ ] **Step 3: Implement `scripts/transform.js`**

Create `scripts/transform.js`:
```js
// Pure transforms from dbtojs output to the runtime data + draft mapping.
// dbtojs emits coordinates as v3(x,y,z); callers evaluate that file with a
// v3 stub returning [x,y,z], so positions/frames are already plain arrays here.

export function trimData(nodes, transitions) {
  const positions = nodes.map((n) => ({ id: n.id, coords: n.position }));
  const trimmedTransitions = transitions.map((t) => ({
    id: t.id,
    name: (t.description && t.description[0]) || `transition ${t.id}`,
    tags: t.tags || [],
    from: t.from.node,
    to: t.to.node,
    frames: t.frames,
  }));
  return { positions, transitions: trimmedTransitions };
}

// "Butterfly Guard" -> "butterfly_guard"; also yields the looser "butterfly".
function slugVariants(name) {
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const words = slug.split("_").filter(Boolean);
  const variants = new Set([slug, ...words]);
  return [...variants];
}

export function draftMapping(techniqueNames, data) {
  const map = {};
  for (const name of techniqueNames) {
    const variants = slugVariants(name);
    const ids = data.transitions
      .filter((t) => t.tags.some((tag) => variants.includes(tag)))
      .map((t) => t.id);
    map[name] = ids;
  }
  return map;
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- transform`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add scripts/transform.js scripts/transform.test.js
git commit -m "feat: add grapplemap data transform functions"
```

---

## Task 3: Generate the data + draft mapping

Wires the transform to real GrappleMap data by building and running `dbtojs`.

**Files:**
- Create: `scripts/gen-grapplemap-data.mjs`
- Create: `scripts/gen-grapplemap-data.sh`
- Create (generated): `src/data/grapplemap.json`
- Create (generated): `src/data/grapplemapMapping.draft.js`

- [ ] **Step 1: Write the Node generator that evaluates dbtojs output**

Create `scripts/gen-grapplemap-data.mjs`:
```js
// Reads dbtojs's transitions.js, trims it, writes grapplemap.json + a draft mapping.
// Usage: node scripts/gen-grapplemap-data.mjs <path-to-transitions.js>
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { trimData, draftMapping } from "./transform.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");

const transitionsJsPath = process.argv[2];
if (!transitionsJsPath) {
  console.error("usage: node gen-grapplemap-data.mjs <transitions.js>");
  process.exit(1);
}

// dbtojs output assigns globals `nodes`, `transitions`, `tags` and uses v3(x,y,z).
const src = fs.readFileSync(transitionsJsPath, "utf8");
const sandbox = { v3: (x, y, z) => [x, y, z] };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

const data = trimData(sandbox.nodes, sandbox.transitions);

// Collect every leaf technique name from the app's tree.
const treeModule = await import(path.join(repoRoot, "src/data/techniques.js"));
const tree = treeModule.default;
const names = [];
(function walk(node) {
  if (!node.c || node.c.length === 0) { if (node.n) names.push(node.n); }
  else node.c.forEach(walk);
})(tree);

const draft = draftMapping(names, data);

fs.mkdirSync(path.join(repoRoot, "src/data"), { recursive: true });
fs.writeFileSync(
  path.join(repoRoot, "src/data/grapplemap.json"),
  JSON.stringify(data)
);

const draftBody =
  "// AUTO-GENERATED DRAFT. Copy entries into grapplemapMapping.js and curate.\n" +
  "export default " + JSON.stringify(draft, null, 2) + ";\n";
fs.writeFileSync(path.join(repoRoot, "src/data/grapplemapMapping.draft.js"), draftBody);

const matched = Object.values(draft).filter((a) => a.length > 0).length;
console.log(`Wrote grapplemap.json (${data.transitions.length} transitions).`);
console.log(`Draft mapping: ${matched}/${names.length} techniques auto-matched.`);
```

- [ ] **Step 2: Write the build wrapper**

Create `scripts/gen-grapplemap-data.sh`:
```bash
#!/usr/bin/env bash
# One-time / on-update: build GrappleMap's dbtojs, run it, transform the output.
set -euo pipefail

GM_REPO="${GM_REPO:-/home/ben/devcorner/GrappleMap/GrappleMap}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"

echo ">> Building dbtojs (needs GrappleMap dev deps; run its scripts/apt-install-devtools.sh once)"
( cd "$GM_REPO/src" && scons -j8 dbtojs )

WORK="$(mktemp -d)"
echo ">> Running dbtojs -> $WORK/transitions.js"
( cd "$WORK" && "$GM_REPO/src/dbtojs" --db "$GM_REPO/GrappleMap.txt" --output_dir "$WORK" )

echo ">> Transforming"
node "$HERE/scripts/gen-grapplemap-data.mjs" "$WORK/transitions.js"

rm -rf "$WORK"
echo ">> Done."
```

- [ ] **Step 3: Make the wrapper executable and run the full generation**

Run (cwd `/home/ben/devcorner/bjj-techniques`):
```bash
chmod +x scripts/gen-grapplemap-data.sh
./scripts/gen-grapplemap-data.sh
```
Expected: prints transition count and `N/215 techniques auto-matched` (N is typically 60-120). If `scons`/Boost are missing, first run `/home/ben/devcorner/GrappleMap/GrappleMap/scripts/apt-install-devtools.sh`.

- [ ] **Step 4: Sanity-check the generated data**

Run:
```bash
node -e "const d=require('./src/data/grapplemap.json'); console.log('transitions',d.transitions.length,'positions',d.positions.length); const t=d.transitions.find(x=>x.frames.length>2); console.log('sample',t.name,'frames',t.frames.length,'joints/player',t.frames[0][0].length);"
```
Expected: non-zero counts; `joints/player` is `23`.

- [ ] **Step 5: Commit the generated data + scripts**

```bash
git add scripts/gen-grapplemap-data.mjs scripts/gen-grapplemap-data.sh src/data/grapplemap.json src/data/grapplemapMapping.draft.js
git commit -m "feat: generate grapplemap.json and draft technique mapping"
```

---

## Task 4: Curated mapping module

The draft becomes the seed for the curated source-of-truth file.

**Files:**
- Create: `src/data/grapplemapMapping.js`

- [ ] **Step 1: Seed the curated map from the draft**

Run (cwd `/home/ben/devcorner/bjj-techniques`):
```bash
cp src/data/grapplemapMapping.draft.js src/data/grapplemapMapping.js
```
Then edit the header comment at the top of `src/data/grapplemapMapping.js` to:
```js
// Curated technique-name -> GrappleMap transition IDs (source of truth).
// Seeded from grapplemapMapping.draft.js; hand-curate entries over time.
// Empty array or missing key = "no animation available yet".
export default {
```
(Leave the generated entries below it; keep the closing `};`.)

- [ ] **Step 2: Verify it imports as a plain object**

Run:
```bash
node --input-type=module -e "import('./src/data/grapplemapMapping.js').then(m=>console.log('keys',Object.keys(m.default).length))"
```
Expected: prints `keys 215` (or the current leaf count).

- [ ] **Step 3: Commit**

```bash
git add src/data/grapplemapMapping.js
git commit -m "feat: add curated grapplemap mapping (seeded from draft)"
```

---

## Task 5: Selection logic (pure, TDD)

**Files:**
- Create: `src/grapplemap/selection.js`
- Test: `src/grapplemap/selection.test.js`

- [ ] **Step 1: Write failing tests**

Create `src/grapplemap/selection.test.js`:
```js
import { test, expect } from "vitest";
import { getPool, pickRandom, pickReload } from "./selection.js";

const mapping = { "Half Guard": [45, 78], "Mount": [], "Single": [9] };

test("getPool returns the mapped ids", () => {
  expect(getPool("Half Guard", mapping)).toEqual([45, 78]);
});

test("getPool returns [] for missing or empty techniques", () => {
  expect(getPool("Mount", mapping)).toEqual([]);
  expect(getPool("Unknown", mapping)).toEqual([]);
});

test("pickRandom returns a member of the pool", () => {
  const pool = [45, 78];
  expect(pool).toContain(pickRandom(pool, () => 0.99));
  expect(pickRandom(pool, () => 0)).toBe(45);
});

test("pickRandom returns null for empty pool", () => {
  expect(pickRandom([], Math.random)).toBeNull();
});

test("pickReload returns a different id when pool has >1 element", () => {
  const pool = [45, 78];
  // rng forces index 0 (=45), but current is 45, so it must advance to 78.
  expect(pickReload(pool, 45, () => 0)).toBe(78);
});

test("pickReload returns the single id when pool has 1 element", () => {
  expect(pickReload([9], 9, Math.random)).toBe(9);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test -- selection`
Expected: FAIL — cannot resolve `./selection.js`.

- [ ] **Step 3: Implement `src/grapplemap/selection.js`**

Create `src/grapplemap/selection.js`:
```js
// Pure helpers for choosing which transition to show. rng defaults to Math.random
// but is injectable for tests.

export function getPool(techniqueName, mapping) {
  const pool = mapping[techniqueName];
  return Array.isArray(pool) ? pool : [];
}

export function pickRandom(pool, rng = Math.random) {
  if (!pool || pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)];
}

// Re-roll, guaranteeing a different id when the pool allows it.
export function pickReload(pool, currentId, rng = Math.random) {
  if (!pool || pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  let next = pickRandom(pool, rng);
  if (next === currentId) {
    const idx = (pool.indexOf(currentId) + 1) % pool.length;
    next = pool[idx];
  }
  return next;
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- selection`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add src/grapplemap/selection.js src/grapplemap/selection.test.js
git commit -m "feat: add grapplemap transition selection logic"
```

---

## Task 6: Player core (ported renderer + interpolation test)

Ports the Babylon stick-figure rendering from GrappleMap `gm.js` into a self-contained module with a simple imperative API. The interpolation math is unit-tested; the WebGL rendering is verified manually in Task 8.

**Files:**
- Create: `src/grapplemap/player.js`
- Test: `src/grapplemap/player.test.js`

- [ ] **Step 1: Write a failing test for the pure interpolation helper**

Create `src/grapplemap/player.test.js`:
```js
import { test, expect } from "vitest";
import { lerpFrame } from "./player.js";

test("lerpFrame interpolates each joint coordinate per player", () => {
  const a = [[[0, 0, 0]], [[0, 0, 0]]];
  const b = [[[2, 4, 6]], [[10, 0, 0]]];
  const out = lerpFrame(a, b, 0.5);
  expect(out[0][0]).toEqual([1, 2, 3]);
  expect(out[1][0]).toEqual([5, 0, 0]);
});

test("lerpFrame at c=0 returns the first frame's values", () => {
  const a = [[[1, 2, 3]], [[4, 5, 6]]];
  const b = [[[9, 9, 9]], [[9, 9, 9]]];
  const out = lerpFrame(a, b, 0);
  expect(out[0][0]).toEqual([1, 2, 3]);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test -- player`
Expected: FAIL — cannot resolve `./player.js`.

- [ ] **Step 3: Implement `src/grapplemap/player.js`**

Create `src/grapplemap/player.js`:
```js
// Stick-figure player ported from GrappleMap's gm.js (public domain).
// Renders one transition's frames on a loop in a Babylon.js scene.
import * as BABYLON from "babylonjs";

// --- joint indices (must match GrappleMap positions.cpp) ---
const LeftToe = 0, RightToe = 1, LeftHeel = 2, RightHeel = 3,
  LeftAnkle = 4, RightAnkle = 5, LeftKnee = 6, RightKnee = 7,
  LeftHip = 8, RightHip = 9, LeftShoulder = 10, RightShoulder = 11,
  LeftElbow = 12, RightElbow = 13, LeftWrist = 14, RightWrist = 15,
  LeftHand = 16, RightHand = 17, LeftFingers = 18, RightFingers = 19,
  Core = 20, Neck = 21, Head = 22;

// [ [jointA, jointB], length, midRadius, draw? ]
const segments = [
  [[LeftToe, LeftHeel], 0.23, 0.025, true], [[LeftToe, LeftAnkle], 0.18, 0.025, true],
  [[LeftHeel, LeftAnkle], 0.09, 0.025, true], [[LeftAnkle, LeftKnee], 0.43, 0.055, true],
  [[LeftKnee, LeftHip], 0.43, 0.085, true], [[LeftHip, Core], 0.27, 0.1, true],
  [[Core, LeftShoulder], 0.37, 0.075, true], [[LeftShoulder, LeftElbow], 0.29, 0.06, true],
  [[LeftElbow, LeftWrist], 0.26, 0.03, true], [[LeftWrist, LeftHand], 0.08, 0.02, true],
  [[LeftHand, LeftFingers], 0.08, 0.02, true], [[LeftWrist, LeftFingers], 0.14, 0.02, false],
  [[RightToe, RightHeel], 0.23, 0.025, true], [[RightToe, RightAnkle], 0.18, 0.025, true],
  [[RightHeel, RightAnkle], 0.09, 0.025, true], [[RightAnkle, RightKnee], 0.43, 0.055, true],
  [[RightKnee, RightHip], 0.43, 0.085, true], [[RightHip, Core], 0.27, 0.1, true],
  [[Core, RightShoulder], 0.37, 0.075, true], [[RightShoulder, RightElbow], 0.29, 0.06, true],
  [[RightElbow, RightWrist], 0.27, 0.03, true], [[RightWrist, RightHand], 0.08, 0.02, true],
  [[RightHand, RightFingers], 0.08, 0.02, true], [[RightWrist, RightFingers], 0.14, 0.02, false],
  [[LeftHip, RightHip], 0.23, 0.1, false], [[LeftShoulder, Neck], 0.175, 0.065, true],
  [[RightShoulder, Neck], 0.175, 0.065, true], [[Neck, Head], 0.165, 0.05, true],
];

// [radius, drawSphere?]
const joints = [
  [0.025, false], [0.025, false], [0.03, false], [0.03, false], [0.03, true], [0.03, true],
  [0.05, true], [0.05, true], [0.09, true], [0.09, true], [0.08, true], [0.08, true],
  [0.045, true], [0.045, true], [0.02, false], [0.02, false], [0.02, true], [0.02, true],
  [0.02, false], [0.02, false], [0.1, false], [0.05, false], [0.11, true],
];

// --- pure interpolation (unit-tested) ---
export function lerpFrame(a, b, c) {
  const out = [[], []];
  for (let pl = 0; pl < 2; pl++)
    for (let j = 0; j < joints.length; j++)
      out[pl].push([
        a[pl][j][0] * (1 - c) + b[pl][j][0] * c,
        a[pl][j][1] * (1 - c) + b[pl][j][1] * c,
        a[pl][j][2] * (1 - c) + b[pl][j][2] * c,
      ]);
  return out;
}

function v3(x, y, z) { return new BABYLON.Vector3(x, y, z); }
function frameToV3(frame) {
  return [frame[0].map((c) => v3(c[0], c[1], c[2])),
          frame[1].map((c) => v3(c[0], c[1], c[2]))];
}

function cylinderPaths(from_radius, to_radius, from, to, faces) {
  const s = (Math.PI * 2) / faces;
  const a = BABYLON.Vector3.Cross(to.subtract(from), v3(1, 1, 1).subtract(from)).normalize();
  const b = BABYLON.Vector3.Cross(to.subtract(from), a).normalize();
  const p0 = [], p1 = [];
  for (let i = faces; i >= 0; --i) {
    p0.push(from.add(a.scale(from_radius * Math.sin(i * s))).add(b.scale(from_radius * Math.cos(i * s))));
    p1.push(to.add(a.scale(to_radius * Math.sin(i * s))).add(b.scale(to_radius * Math.cos(i * s))));
  }
  return [p0, p1];
}

function animatedCylinder(from_radius, to_radius, from, to, faces, scene) {
  const path = cylinderPaths(from_radius, to_radius, from, to, faces);
  const mesh = BABYLON.Mesh.CreateRibbon("ribbon", path, false, false, 0, scene, true, BABYLON.Mesh.SINGLESIDE);
  const positions = new Float32Array(mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind));
  const indices = new Uint16Array(mesh.getIndices());
  const normals = new Float32Array(positions.length);
  mesh.update = function (from_, to_) {
    const paths = cylinderPaths(from_radius, to_radius, from_, to_, faces);
    let i = 0;
    for (let pl = 0; pl !== 2; ++pl)
      for (let face = 0; face <= faces; ++face) {
        const d = paths[pl][face];
        positions[i++] = d.x; positions[i++] = d.y; positions[i++] = d.z;
      }
    mesh.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions, true);
    BABYLON.VertexData.ComputeNormals(positions, indices, normals);
    mesh.updateVerticesData(BABYLON.VertexBuffer.NormalKind, normals);
  };
  return mesh;
}

function buildPlayer(position, material, scene) {
  const segUpdaters = [];
  for (let i = 0; i < segments.length; i++) {
    if (segments[i][3]) {
      const jFrom = segments[i][0][0], jTo = segments[i][0][1];
      const rTo = joints[jTo][0], rFrom = joints[jFrom][0], rCenter = segments[i][2];
      const from = position[jFrom], to = position[jTo];
      const center = from.add(to).scale(0.5);
      const ac = animatedCylinder(rFrom, rCenter, from, center, 16, scene);
      const ac2 = animatedCylinder(rCenter, rTo, center, to, 16, scene);
      ac.material = material; ac2.material = material;
      segUpdaters.push(((ac_, ac2_) => (f, t) => {
        const c = f.add(t).scale(0.5); ac_.update(f, c); ac2_.update(c, t);
      })(ac, ac2));
    } else segUpdaters.push(null);
  }
  const spheres = [];
  for (let j = 0; j < joints.length; j++) {
    const sphere = BABYLON.Mesh.CreateSphere("s", 8, joints[j][0] * 2, scene);
    sphere.material = material; sphere.position = position[j];
    spheres.push(sphere);
  }
  return (player) => {
    for (let j = 0; j < joints.length; j++) spheres[j].position = player[j];
    for (let s = 0; s < segments.length; s++)
      if (segUpdaters[s]) segUpdaters[s](player[segments[s][0][0]], player[segments[s][0][1]]);
  };
}

function buildScene(engine, canvas, initialFrame) {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color3(1, 1, 1);
  const cam = new BABYLON.ArcRotateCamera("cam", 0, Math.PI / 4, 2.5, new BABYLON.Vector3(0, 0, 0), scene);
  cam.wheelPrecision = 30; cam.lowerBetaLimit = 0; cam.upperRadiusLimit = 4; cam.lowerRadiusLimit = 1;
  cam.attachControl(canvas);
  const amb = new BABYLON.HemisphericLight("amb", new BABYLON.Vector3(0, 1, 0), scene);
  amb.specular = new BABYLON.Color3(0.24, 0.24, 0.24);
  const l0 = new BABYLON.PointLight("l0", new BABYLON.Vector3(2, 2, 2), scene);
  l0.specular = new BABYLON.Color3(0.4, 0.4, 0.4);
  const l1 = new BABYLON.PointLight("l1", new BABYLON.Vector3(-2, 2, -2), scene);
  l1.specular = new BABYLON.Color3(0.4, 0.4, 0.4);

  const skins = [new BABYLON.StandardMaterial("red", scene), new BABYLON.StandardMaterial("blue", scene)];
  skins[0].diffuseColor = new BABYLON.Color3(0.1, 0, 0);
  skins[1].diffuseColor = new BABYLON.Color3(0, 0, 0.1);
  skins[0].specularColor = BABYLON.Color3.Red(); skins[1].specularColor = BABYLON.Color3.Blue();
  skins[0].specularPower = 0; skins[1].specularPower = 0;

  const drawers = [buildPlayer(initialFrame[0], skins[0], scene),
                   buildPlayer(initialFrame[1], skins[1], scene)];
  const draw = (p) => { drawers[0](p[0]); drawers[1](p[1]); };
  return { scene, cam, draw };
}

// Public API: createPlayer(canvas) -> { play(transition), dispose() }
export function createPlayer(canvas) {
  const engine = new BABYLON.Engine(canvas, true);
  let scene = null, draw = null, cam = null;
  let frames = [];      // array of v3-frames
  let cursor = 0;       // continuous position in [0, frames.length)
  const speed = 0.0009; // frames per ms

  const onResize = () => engine.resize();
  window.addEventListener("resize", onResize);

  function tick() {
    if (frames.length < 2) { if (frames.length === 1 && draw) draw(frames[0]); return; }
    cursor = (cursor + engine.getDeltaTime() * speed) % frames.length;
    const i = Math.floor(cursor);
    const next = (i + 1) % frames.length;
    const arrFrame = lerpFrame(
      frames[i].map((pl) => pl.map((v) => [v.x, v.y, v.z])),
      frames[next].map((pl) => pl.map((v) => [v.x, v.y, v.z])),
      cursor - i
    );
    draw(frameToV3(arrFrame));
  }

  return {
    play(transition) {
      frames = transition.frames.map(frameToV3);
      cursor = 0;
      if (scene) scene.dispose();
      const built = buildScene(engine, canvas, frames[0]);
      scene = built.scene; draw = built.draw; cam = built.cam;
      scene.registerBeforeRender(tick);
      engine.stopRenderLoop();
      engine.runRenderLoop(() => scene.render());
    },
    dispose() {
      window.removeEventListener("resize", onResize);
      engine.stopRenderLoop();
      if (scene) scene.dispose();
      engine.dispose();
    },
  };
}
```

- [ ] **Step 4: Run to verify the interpolation test passes**

Run: `npm test -- player`
Expected: PASS, 2 tests. (Babylon code is not exercised in jsdom; only `lerpFrame` is imported/tested.)

- [ ] **Step 5: Commit**

```bash
git add src/grapplemap/player.js src/grapplemap/player.test.js
git commit -m "feat: add babylon stick-figure player ported from gm.js"
```

---

## Task 7: TechniqueViewer component

**Files:**
- Create: `src/TechniqueViewer.jsx`

- [ ] **Step 1: Implement the component**

Create `src/TechniqueViewer.jsx`:
```jsx
import { useEffect, useRef, useState } from "react";
import { TEXT_MUTED, BORDER, SURFACE2, TEXT } from "./theme.js";
import mapping from "./data/grapplemapMapping.js";
import { getPool, pickRandom, pickReload } from "./grapplemap/selection.js";

// Lazy, cached load of the (large) animation data.
let dataPromise = null;
function loadData() {
  if (!dataPromise) dataPromise = import("./data/grapplemap.json").then((m) => m.default);
  return dataPromise;
}

export default function TechniqueViewer({ techniqueName }) {
  const pool = getPool(techniqueName, mapping);
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  const dataRef = useRef(null);
  const [currentId, setCurrentId] = useState(() => pickRandom(pool));
  const [status, setStatus] = useState("loading"); // loading | ready | error | empty

  // Reset selection when the technique changes.
  useEffect(() => {
    setCurrentId(pickRandom(getPool(techniqueName, mapping)));
  }, [techniqueName]);

  useEffect(() => {
    if (currentId == null) { setStatus("empty"); return; }
    let cancelled = false;
    setStatus("loading");
    loadData()
      .then((data) => {
        if (cancelled) return;
        dataRef.current = data;
        const transition = data.transitions.find((t) => t.id === currentId);
        if (!transition) { setStatus("error"); return; }
        if (!playerRef.current) {
          // Imported lazily so Babylon stays out of the initial bundle.
          return import("./grapplemap/player.js").then(({ createPlayer }) => {
            if (cancelled) return;
            playerRef.current = createPlayer(canvasRef.current);
            playerRef.current.play(transition);
            setStatus("ready");
          });
        }
        playerRef.current.play(transition);
        setStatus("ready");
      })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, [currentId]);

  // Dispose the Babylon engine on unmount.
  useEffect(() => () => {
    if (playerRef.current) { playerRef.current.dispose(); playerRef.current = null; }
  }, []);

  if (pool.length === 0)
    return (
      <div style={{ fontSize: 13, color: TEXT_MUTED, padding: "10px 0 14px" }}>
        No animation available yet.
      </div>
    );

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ position: "relative", width: "100%", height: 280, borderRadius: 10, overflow: "hidden", border: `1px solid ${BORDER}`, background: "#fff" }}>
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: status === "ready" ? "block" : "none", outline: "none" }} />
        {status === "loading" && <Overlay text="Loading animation…" />}
        {status === "error" && <Overlay text="Could not load animation." />}
        <button
          onClick={() => setCurrentId((id) => pickReload(pool, id))}
          title="Show another technique variation"
          style={{ position: "absolute", top: 8, right: 8, width: 32, height: 32, borderRadius: 8, cursor: "pointer", border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 15, display: pool.length > 1 ? "flex" : "none", alignItems: "center", justifyContent: "center" }}
        >↻</button>
      </div>
    </div>
  );
}

function Overlay({ text }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#555", fontSize: 13 }}>
      {text}
    </div>
  );
}
```

- [ ] **Step 2: Verify the app still builds**

Run: `npm run build`
Expected: build succeeds (the dynamic `import` of `grapplemap.json` and `player.js` become separate chunks).

- [ ] **Step 3: Commit**

```bash
git add src/TechniqueViewer.jsx
git commit -m "feat: add TechniqueViewer component"
```

---

## Task 8: Integrate into the modal + manual verification

**Files:**
- Modify: `src/App.jsx` (import + modal body + modal width)

- [ ] **Step 1: Import the viewer**

In `src/App.jsx`, after line 2 (`import BeltRequirements ...`), add:
```jsx
import TechniqueViewer from "./TechniqueViewer.jsx";
```

- [ ] **Step 2: Render the viewer inside the modal**

In `src/App.jsx`, in the description-modal block, the description paragraph currently is (around line 342):
```jsx
              {/* Description */}
              <p style={{
                fontSize: 14, lineHeight: 1.65, color: TEXT_MUTED,
                margin: 0,
              }}>{text || t.noDescription}</p>
```
Insert the viewer immediately **before** that `{/* Description */}` comment:
```jsx
              {/* Technique animation */}
              <TechniqueViewer techniqueName={nd.n} />

```

- [ ] **Step 3: Widen the modal to fit the canvas**

In `src/App.jsx`, find the inner modal container style (around line 321) with `maxWidth: 420` and change it to:
```jsx
                maxWidth: 520, width: "100%",
```

- [ ] **Step 4: Run the dev server and verify manually**

Run: `npm run dev`
Then in a browser at the shown localhost URL:
- Click a technique that has a mapping (e.g. one whose draft entry was non-empty, such as "Butterfly Guard" or "Half Guard"). Expected: two stick figures animate in a loop; you can drag to rotate.
- Click the ↻ button. Expected: a different variation loads (when the pool has >1).
- Click a technique with no mapping (e.g. "Donkey Guard"). Expected: "No animation available yet."
- Close the modal, open another, repeat. Expected: no console errors; previous engine disposed.

- [ ] **Step 5: Run the full test suite**

Run: `npm test`
Expected: all tests PASS (transform, selection, player).

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx
git commit -m "feat: show GrappleMap animation in technique modal"
```

---

## Self-Review notes

- **Spec coverage:** architecture artifacts (Tasks 2-7), data acquisition via `dbtojs` (Task 3), curated mapping seeded from a draft (Tasks 3-4), random pick + reload-different (Task 5), live WebGL player ported from `gm.js` (Task 6), modal integration above the description (Task 8), error/empty/WebGL-failure handling (Task 7 status states + `pool.length === 0`), lazy-loading of `grapplemap.json` and Babylon (Task 7), unit tests for pure logic + manual WebGL verification (Tasks 2/5/6/8). All covered.
- **Babylon risk:** Task 1 pins `babylonjs@6` and Task 6 uses only legacy APIs (`Mesh.CreateRibbon/CreateLines/CreateSphere`, `ArcRotateCamera`, `StandardMaterial`) present in that line; Task 8 step 4 is the first real render and the point to fall back to vendoring the repo's `babylon.js` if an API is missing.
- **Type consistency:** transition shape `{id,name,tags,from,to,frames}` is produced in `trimData` (Task 2) and consumed identically in `TechniqueViewer`/`player` (`t.id`, `t.frames`). Selection helpers `getPool`/`pickRandom`/`pickReload` are defined in Task 5 and called with the same signatures in Task 7. `lerpFrame` and `createPlayer` defined in Task 6, used in Task 7.
- **Data note:** `grapplemap.json` is committed (Task 3); regeneration is a documented one-liner (`scripts/gen-grapplemap-data.sh`).
