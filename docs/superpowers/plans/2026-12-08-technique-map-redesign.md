# Technique Map Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the sideways SVG technique tree with a cleaned-up, three-level taxonomy shown as overview cards → grouped technique chips, in a new light "Tatami" theme, with all screen state in the URL hash.

**Architecture:** `techniques.js` is rewritten to root → 6 areas (`id` slug, no `n`) → optional groups → techniques. A one-off migration script rebuilds `descriptions.js` and `grapplemapMapping.js` from the old files via an explicit source map. Pure helpers in a new `src/techniqueMap.js` (replacing `treeLayout.js`) do filtering, slugs, hash parsing and belt counts; `App.jsx` becomes a thin shell that reads `location.hash` and renders `Overview`, `AreaPage`, search results, `BeltRequirements` and `TechniqueModal`.

**Tech Stack:** React 19, Vite 6, Vitest 4 (jsdom, globals), inline styles, pnpm. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-08-technique-map-redesign-design.md` (read it; the taxonomy section is the source of truth for Task 1). Visual reference: `.superpowers/brainstorm/192211-1796730851/content/page-prototype-tatami.html` (open in a browser; not committed).

## Global Constraints

- React 19 + Vite, inline styles, colours from `theme.js`. No new dependencies.
- `grapplemap.json` stays lazy-loaded (unchanged).
- Mobile: no horizontal page scroll at 360 px width; tap targets ≥ 40 px tall.
- Max three levels: area → group → technique. Every technique name appears exactly once.
- Belt values unchanged from today; a merged technique keeps the survivor's belt (as listed in the spec taxonomy).
- Technique and group names stay English; area names and intros are translated (EN/DE) via i18n.
- No router library; all screen state lives in `location.hash`.
- Run tests with `pnpm test`; single file `pnpm exec vitest run <path>`.

## Review Focus

1. **Bad or stale hash** (`#foo`, `#submissions/nope`, `#belts/x`): show overview / area without popup; never crash. → Task 2 `parseHash` tests, Task 4 smoke test.
2. **Slug collisions**: two technique names that slugify identically would open the wrong popup. → Task 1 integrity test asserts all technique slugs are globally unique.
3. **Search input quirks** (`"  D'ARCE "`, `"50/50"`, `"("`): trimmed, case-insensitive plain substring match, no regex. → Task 2 `filterArea` tests.
4. **Search + belt filter giving zero results**: overview shows all six cards dimmed with count 0; search view shows the "no matches" text. → Task 2 test (empty result), Task 4 smoke test.
5. **Deep link then close** (page opened at `#standing/double-leg`, user clicks Close): lands on `#standing`, does not leave the site via `history.back()`. → Task 4 smoke test.

---

### Task 1: New taxonomy + data key migration

**Files:**
- Rewrite: `src/data/techniques.js`
- Regenerate: `src/data/descriptions.js`, `src/data/grapplemapMapping.js`
- Create (temporary, deleted before commit): `scripts/migrate-taxonomy.mjs`
- Test: `src/data/techniques.test.js`

**Interfaces:**
- Produces: `techniques.js` default export shape:
  ```js
  { n: "BJJ Techniques", c: [
      { id: "standing", c: [ { n: "Takedowns", c: [ { n: "Double Leg", b: "W" }, … ] }, … ] },
      { id: "passes",   c: [ { n: "Knee Slide Guard Pass", b: "W" }, … ] },   // group-less area: leaves directly
      … ] }
  ```
  Area order fixed: `standing, positions, sweeps, passes, escapes, submissions`. Areas and groups have no `b`. Every leaf has `n` and `b` and no `c`.
- Produces: `descriptions.{en,de}` and `grapplemapMapping` keyed by exactly the set of leaf names (no category keys, no root key).

Note: the app will not render between this task and Task 4 (old `App.jsx` expects `n` on every node). Tests stay green.

- [ ] **Step 1: Write the failing integrity test** `src/data/techniques.test.js`

```js
import tree from "./techniques.js";
import descriptions from "./descriptions.js";
import mapping from "./grapplemapMapping.js";
// Task 2 replaces this with: import { slugify } from "../techniqueMap.js";
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const leaves = [];
const walk = (node, depth) => node.c ? node.c.forEach((ch) => walk(ch, depth + 1)) : leaves.push({ ...node, depth });
walk(tree, 0);

test("areas are the six fixed ids in order", () => {
  expect(tree.c.map((a) => a.id)).toEqual(["standing", "positions", "sweeps", "passes", "escapes", "submissions"]);
});
test("max depth is area → group → technique", () => {
  expect(Math.max(...leaves.map((l) => l.depth))).toBeLessThanOrEqual(3);
});
test("every technique has a valid belt", () => {
  for (const l of leaves) expect(["W", "B", "P", "Br", "Bk"]).toContain(l.b);
});
test("technique names and slugs are unique", () => {
  const names = leaves.map((l) => l.n);
  expect(new Set(names).size).toBe(names.length);
  expect(new Set(names.map(slugify)).size).toBe(names.length);
});
test("every technique has en+de description and a mapping key; no extra keys", () => {
  const names = leaves.map((l) => l.n).sort();
  expect(Object.keys(descriptions.en).sort()).toEqual(names);
  expect(Object.keys(descriptions.de).sort()).toEqual(names);
  expect(Object.keys(mapping).sort()).toEqual(names);
});
test("spot checks from spec", () => {
  expect(leaves.length).toBe(148);
  expect(names(leaves)).not.toContain("Rape Choke");
  expect(mapping["Turtle"].length).toBeGreaterThanOrEqual(141);         // union of Turtle Position + Turtle Escapes
  expect(descriptions.en["Back Take from North-South"]).toMatch(/north-south/i); // old back-mount "North South"
  expect(descriptions.en["North South"]).not.toBe(descriptions.en["Back Take from North-South"]); // old "North South Position"
});
function names(ls) { return ls.map((l) => l.n); }
```

The 148 count comes from the spec taxonomy; if your count of the spec list differs, the spec list wins and you fix the number, not the list.

- [ ] **Step 2: Run** `pnpm exec vitest run src/data/techniques.test.js` — Expected: FAIL (areas have no `id`).

- [ ] **Step 3: Rewrite `src/data/techniques.js`** to exactly the spec's "Proposed taxonomy" (names, groups, belts, order as listed). Keep the two header comment lines about belts. Group-less areas: `passes`, `escapes`.

- [ ] **Step 4: Write `scripts/migrate-taxonomy.mjs`** that:
  1. reads the **old** data from git: `git show HEAD:src/data/descriptions.js` / `grapplemapMapping.js` (write each to a temp `.mjs` and `import()` it),
  2. imports the new `techniques.js` and walks its leaves,
  3. for each leaf `name`, takes `sources = SOURCES[name] ?? [name]`; description (en and de) = old text of `sources[0]`; mapping = deduplicated union of old arrays of all sources (missing key ⇒ `[]`); throws if `sources[0]` has no old en or de description,
  4. writes both files grouped by area with a `// ── <area id> ──` comment before each area, keys in tree order, `JSON.stringify` for keys/values; keep `grapplemapMapping.js`'s existing 3-line header comment and `export default {…}` form; keep `descriptions.js`'s `const descriptions = { en: {…}, de: {…} }; export default descriptions;` form.

  Reading old data from a snapshot means renames and the `North South` swap need no ordering. The source map (new name → [primary old name, …merged old names]); every leaf not listed keeps its own name:

```js
const SOURCES = {
  "Figure Four Grip": ["Figure Four Hold"],
  "Closed Guard": ["Basic Closed Guard"],
  "Meat Hook": ["The Meat Hook"],
  "New School": ["The New School"],
  "Open Guard": ["Standard Open Guard"],
  "Sitting Guard": ["Sitting Open Guard", "Sit-up Guard"],
  "Half Guard": ["Standard"],
  "Double Triangle Half Guard": ["Double Triangle"],
  "Mount": ["Full Mount"],
  "Grapevine Mount": ["Full Hooks"],
  "Side Control": ["Side Control / Side Mount", "Cross Side Position"],
  "North South": ["North South Position"],
  "Back Control": ["Back Mount", "From Behind", "From Back"],
  "Body Triangle": ["Body Triangle", "Body Lock / Body Triangle"],
  "Back Take from Front": ["From Front"],
  "Back Take from Turtle": ["Over Turtle", "Turtle Attacks"],
  "Back Take from North-South": ["North South"],
  "Turtle": ["Turtle Position", "Turtle Escapes"],
  "Flower Sweep": ["Flower Sweep", "Pendulum Sweep"],
  "Clock Choke / Okuri Eri Jime": ["Clock Choke / Okuri Eri Jime", "Standard Clock Choke"],
  "Throat Push Choke": ["Rape Choke"],
  "Armbar / Juji-gatame": ["Cross Armlock / Juji-gatame", "Armbar"],
  "Americana": ["Americana Lock", "Keylock / Bent Armlock"],
  "Wrist Lock": ["Wrist Locks"],
  "Straight Ankle Lock": ["Ankle Lock", "Achilles Lock"],
};
```

- [ ] **Step 5: Run** `node scripts/migrate-taxonomy.mjs`, then `pnpm exec vitest run src/data/techniques.test.js` — Expected: PASS. Then `pnpm test` — Expected: all pass.

- [ ] **Step 6: Delete the script and commit**

```bash
rm scripts/migrate-taxonomy.mjs
git add src/data/techniques.js src/data/descriptions.js src/data/grapplemapMapping.js src/data/techniques.test.js
git commit -m "feat: restructure technique taxonomy into six areas and migrate data keys"
```

---

### Task 2: Pure map helpers (`src/techniqueMap.js`)

**Files:**
- Create: `src/techniqueMap.js`
- Test: `src/techniqueMap.test.js`
- Modify: `src/data/techniques.test.js` (switch to imported `slugify`)

**Interfaces:**
- Consumes: tree shape from Task 1.
- Produces (all named exports):
  - `AREA_IDS: string[]` — `["standing","positions","sweeps","passes","escapes","submissions"]`
  - `slugify(name: string): string` — lowercase, runs of non-`[a-z0-9]` → `-`, trim leading/trailing `-`. `"50/50 Guard"` → `"50-50-guard"`.
  - `filterArea(area, areaName: string, query: string, belt: string|null): Array<{ name: string|null, techniques: Array<{n,b}> }>` — groups in tree order, empty groups removed; group-less area → one group with `name: null`.
  - `beltCounts(techniques: Array<{b}>): { W, B, P, Br, Bk }` — all five keys, zeros included.
  - `parseHash(hash: string): { view: "overview" } | { view: "belts" } | { view: "area", area: string, tech: string|null }`
  - `findTechnique(area, techSlug: string|null): {n,b} | null`

- [ ] **Step 1: Write failing tests** `src/techniqueMap.test.js` against a small fixture plus the real tree:

```js
import tree from "./data/techniques.js";
import { slugify, filterArea, beltCounts, parseHash, findTechnique, AREA_IDS } from "./techniqueMap.js";
const area = (id) => tree.c.find((a) => a.id === id);
const flat = (groups) => groups.flatMap((g) => g.techniques.map((t) => t.n));

test("slugify", () => {
  expect(slugify("50/50 Guard")).toBe("50-50-guard");
  expect(slugify("Brabo / D'arce Choke")).toBe("brabo-d-arce-choke");
  expect(slugify("Kimura / Gyaku Ude-garami")).toBe("kimura-gyaku-ude-garami");
});
test("empty query, no belt: all groups, tree order", () => {
  expect(filterArea(area("submissions"), "Submissions", "", null).map((g) => g.name))
    .toEqual(["Chokes", "Arm Locks", "Leg Locks", "Neck & Spine"]);
});
test("group-less area yields one null-named group", () => {
  const gs = filterArea(area("passes"), "Passes", "", null);
  expect(gs).toHaveLength(1); expect(gs[0].name).toBeNull(); expect(gs[0].techniques).toHaveLength(7);
});
test("query is trimmed, case-insensitive, literal", () => {
  expect(flat(filterArea(area("submissions"), "Submissions", "  D'ARCE ", null))).toEqual(["Brabo / D'arce Choke"]);
  expect(flat(filterArea(area("positions"), "Positionen", "50/50", null))).toEqual(["50/50 Guard"]);
  expect(filterArea(area("sweeps"), "Sweeps", "(", null)).toEqual([]);
});
test("group-name match returns the whole group", () => {
  const gs = filterArea(area("submissions"), "Submissions", "leg locks", null);
  expect(gs.map((g) => g.name)).toEqual(["Leg Locks"]); expect(gs[0].techniques).toHaveLength(7);
});
test("area-name match (translated) returns everything", () => {
  expect(flat(filterArea(area("escapes"), "Befreiungen", "befreiung", null))).toHaveLength(8);
});
test("belt filter applies together with query; zero results => []", () => {
  expect(flat(filterArea(area("submissions"), "Submissions", "leg locks", "W"))).toEqual([]);
  expect(flat(filterArea(area("standing"), "Standing", "", "P"))).toEqual(["Jump To Guard"]);
});
test("beltCounts", () => {
  expect(beltCounts([{ b: "W" }, { b: "W" }, { b: "Br" }])).toEqual({ W: 2, B: 0, P: 0, Br: 1, Bk: 0 });
});
test("parseHash", () => {
  expect(parseHash("")).toEqual({ view: "overview" });
  expect(parseHash("#")).toEqual({ view: "overview" });
  expect(parseHash("#foo")).toEqual({ view: "overview" });
  expect(parseHash("#belts")).toEqual({ view: "belts" });
  expect(parseHash("#belts/x")).toEqual({ view: "belts" });
  expect(parseHash("#submissions")).toEqual({ view: "area", area: "submissions", tech: null });
  expect(parseHash("#submissions/kimura-gyaku-ude-garami")).toEqual({ view: "area", area: "submissions", tech: "kimura-gyaku-ude-garami" });
});
test("findTechnique", () => {
  expect(findTechnique(area("standing"), "double-leg")).toEqual({ n: "Double Leg", b: "W" });
  expect(findTechnique(area("standing"), "nope")).toBeNull();
  expect(findTechnique(area("standing"), null)).toBeNull();
});
test("AREA_IDS matches the tree", () => { expect(AREA_IDS).toEqual(tree.c.map((a) => a.id)); });
```

- [ ] **Step 2: Run** `pnpm exec vitest run src/techniqueMap.test.js` — Expected: FAIL (module missing).

- [ ] **Step 3: Implement `src/techniqueMap.js`.** Match rule for `filterArea`: `q = query.trim().toLowerCase()`; a technique is kept when `(!belt || t.b === belt)` and (`q === ""` or area name includes `q` or its group name includes `q` or `t.n` includes `q`), all via `String.prototype.includes` on lowercased strings.

- [ ] **Step 4: Switch** `src/data/techniques.test.js` to `import { slugify } from "../techniqueMap.js"` and remove the inline copy.

- [ ] **Step 5: Run** `pnpm test` — Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add src/techniqueMap.js src/techniqueMap.test.js src/data/techniques.test.js
git commit -m "feat: add pure helpers for area filtering, slugs and hash parsing"
```

---

### Task 3: Tatami theme + i18n strings

**Files:**
- Modify: `src/theme.js`, `src/i18n.js`, `src/BeltRequirements.jsx`, `src/TechniqueViewer.jsx:83`, `index.html:12-16`

**Interfaces:**
- Produces from `theme.js` (replacing the old values; `ACCENT` is removed):
  `BG="#f1f2ee"`, `SURFACE="#ffffff"`, `SURFACE2="#ffffff"`, `BORDER="#d6dbd3"`, `TEXT="#1d2a22"`, `TEXT_MUTED="#5d6b62"`, `MAT="#2f6e4b"`, `RED="#c8352f"`, `MAT_TEXT_MUTED="#cfe3d5"`,
  `GI_TEXTURE = "repeating-linear-gradient(0deg,#00000005 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,#00000005 0 1px,transparent 1px 3px)"`,
  `MAT_TEXTURE = "repeating-linear-gradient(90deg,#ffffff0a 0 1px,transparent 1px 4px)"`,
  `DOT_RING = "0 0 0 1px #00000040"` (box-shadow for belt dots/badges). `BELTS`, `FF`, `FF_DISPLAY` unchanged.
- Produces from `i18n.js`, in both `en` and `de`:
  - `areas: { [id]: { name, intro } }` (copy below)
  - `title`: en `"BJJ Technique Map"`, de `"BJJ Technik-Karte"`
  - `backToMap` (replaces `backToTree`): en `"Back to Map"`, de `"Zurück zur Karte"`
  - `techniquesCount`: en `"techniques"`, de `"Techniken"`
  - `noMatches`: en `"No techniques match. Clear the search or belt filter."`, de `"Keine Techniken gefunden. Suche oder Gürtelfilter zurücksetzen."`
  - removed: `expandAll`, `collapseAll`, `backToTree`

Area copy (exact):

| id | en name | en intro | de name | de intro |
|---|---|---|---|---|
| standing | Standing | The fight starts on the feet: takedowns, guard pulls, grips. | Standkampf | Der Kampf beginnt im Stand: Takedowns, Guard ziehen, Griffe. |
| positions | Positions | Where you are on the mat: guards, pins, back, turtle. | Positionen | Wo du auf der Matte bist: Guards, Kontrollen, Rücken, Turtle. |
| sweeps | Sweeps | Getting from bottom to top. | Sweeps | Von unten nach oben kommen. |
| passes | Passes | Getting past the legs. | Guard-Pässe | An den Beinen vorbeikommen. |
| escapes | Escapes | Getting out from underneath. | Befreiungen | Aus schlechten Positionen entkommen. |
| submissions | Submissions | Ending it: chokes, joint locks, cranks. | Submissions | Den Kampf beenden: Würger, Hebel, Cranks. |

- [ ] **Step 1: Update `theme.js` and `i18n.js`** as above.
- [ ] **Step 2: Update `BeltRequirements.jsx`:** import list drops `ACCENT`, adds `MAT`, `RED`, `GI_TEXTURE`; title accent bar uses `MAT` with `boxShadow: inset 0 0 0 2px ${MAT}, inset 0 0 0 4px ${RED}` (width 14) as in the prototype header; active language button = `MAT` background, white text; page `backgroundImage: GI_TEXTURE`; header `borderBottom: 3px solid ${RED}`; `t.backToTree` → `t.backToMap`. Belt badges get `boxShadow: DOT_RING`.
- [ ] **Step 3: `TechniqueViewer.jsx:83`** overlay text colour `#555` → `TEXT_MUTED`. **`index.html`** inline styles: body/scrollbar track `#f1f2ee`, thumb `#c9cfc6`, thumb hover `#aab3a8`.
- [ ] **Step 4: Run** `pnpm test` — Expected: all pass. (App is still broken from Task 1; visual check of Belt Requirements happens in Task 4.)
- [ ] **Step 5: Commit**

```bash
git add src/theme.js src/i18n.js src/BeltRequirements.jsx src/TechniqueViewer.jsx index.html
git commit -m "feat: switch to Tatami light theme and add area i18n strings"
```

---

### Task 4: New screens, hash navigation, cleanup

**Files:**
- Rewrite: `src/App.jsx`
- Create: `src/Overview.jsx`, `src/AreaPage.jsx`, `src/TechniqueModal.jsx`
- Delete: `src/treeLayout.js`
- Modify: `src/BeltRequirements.jsx` (props), `.claude/CLAUDE.md` (Architecture + Technique tree sections)
- Test: `src/App.test.jsx`

**Interfaces:**
- Consumes: Task 1 tree; Task 2 `AREA_IDS, slugify, filterArea, beltCounts, parseHash, findTechnique`; Task 3 theme tokens and i18n keys.
- Produces:
  - `Overview({ lang, query: "", belt, onOpenArea(id) })` — six cards; count = techniques in `filterArea(area, name, "", belt)`; card with 0 → `opacity: 0.35`, still clickable; belt bar = one flex segment per belt with count > 0, `flex: count`, height 6, belt colour, `DOT_RING`.
  - `AreaPage({ area, lang, belt, onOpenTechnique(t), onHome() })` — breadcrumb `BJJ › {name}` (BJJ clickable → `onHome`), h2 name (MAT), intro, then per group: heading (Barlow Condensed 800, MAT, 2 px RED underline) unless `name === null`, and chips. Empty → `t.noMatches`.
  - `TechniqueChip({ technique, onClick })` exported from `AreaPage.jsx`: white, 1 px `BORDER`, `minHeight: 40`, belt dot 10 px with `DOT_RING`, full name, `<button>`.
  - `TechniqueModal({ technique, lang, onClose })` — today's modal body (belt badge, name, `<TechniqueViewer techniqueName>`, description or `t.noDescription`, Close button), restyled: white box, `borderTop: 6px solid MAT`, overlay `rgba(20,30,24,.55)`. Escape key → `onClose`.
  - `BeltRequirements({ lang, onBack, onLangChange })` unchanged signature.

**Behaviour (App.jsx):**
- State: `lang`, `query`, `belt`, `hash` (initialised from `location.hash`, updated on `hashchange`). Derived: `route = parseHash(hash)`.
- Header (sticky, `#f8f9f6`, `borderBottom: 3px solid RED`): title (click → `location.hash = ""` and clear query), search input, Belt Requirements button (→ `#belts`), EN/DE toggle. Belt filter row below (All + five belts, as today but on light colours: inactive white with `${color}55` border; white-belt inactive text `TEXT_MUTED`). Old legend, expand/collapse button, tooltip, SVG removed.
- Body: `route.view === "belts"` → `BeltRequirements` (onBack → `location.hash = ""`). Else if `query.trim()` → search results: for each area with non-empty `filterArea(area, name, query, belt)`, an area heading then all its techniques as chips (no group headings); none → `t.noMatches`. Else area view → `AreaPage`, overview → `Overview`.
- Opening a technique: `openedInApp.current = true; location.hash = `${areaId}/${slugify(t.n)}``. Modal shown when `route.view === "area"` and `findTechnique(area, route.tech)` is non-null (also over search results).
- Closing: if `openedInApp.current` → `history.back()`; else `location.hash = route.area`. Reset the ref to false either way.
- Page body: `background: BG`, `backgroundImage: GI_TEXTURE`; content max-width 1000, padding `24px 16px 60px`; overview grid `repeat(auto-fill, minmax(260px, 1fr))`, gap 14. Cards: `background: MAT`, `backgroundImage: MAT_TEXTURE`, `boxShadow: inset 0 0 0 6px ${MAT}, inset 0 0 0 9px ${RED}`, radius 4, padding 22, name Barlow Condensed 800 26 px uppercase white, intro `MAT_TEXT_MUTED`. Match the prototype for anything not stated.

- [ ] **Step 1: Write failing smoke test** `src/App.test.jsx` (react-dom + `act`, no new deps):

```jsx
import { act } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, el;
beforeEach(() => { location.hash = ""; el = document.createElement("div"); document.body.append(el); root = createRoot(el); });
afterEach(() => { act(() => root.unmount()); el.remove(); });
const render = () => act(() => root.render(<App />));
const setHash = (h) => act(() => { location.hash = h; window.dispatchEvent(new HashChangeEvent("hashchange")); });
const text = () => el.textContent;

test("overview shows six area cards", () => {
  render();
  for (const n of ["Standing", "Positions", "Sweeps", "Passes", "Escapes", "Submissions"]) expect(text()).toContain(n);
});
test("area hash shows group headings", () => {
  render(); setHash("#submissions");
  expect(text()).toContain("Leg Locks"); expect(text()).toContain("Heel Hook");
});
test("unknown hash falls back to overview", () => {
  render(); setHash("#nope/whatever");
  expect(text()).toContain("Escapes"); expect(text()).not.toContain("Heel Hook");
});
test("deep-linked technique closes to its area, not history.back", () => {
  const back = vi.spyOn(history, "back");
  location.hash = "#standing/double-leg"; render();
  const close = [...el.querySelectorAll("button")].find((b) => b.textContent === "Close");
  act(() => close.click());
  expect(back).not.toHaveBeenCalled();
  expect(location.hash).toBe("#standing");
});
test("search with no matches shows the message", () => {
  render();
  const input = el.querySelector("input");
  act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "zzzz"); input.dispatchEvent(new Event("input", { bubbles: true })); });
  expect(text()).toContain("No techniques match");
});
```

("Double Leg" has an empty animation pool, so the modal does not load `grapplemap.json` in jsdom.)

- [ ] **Step 2: Run** `pnpm exec vitest run src/App.test.jsx` — Expected: FAIL.
- [ ] **Step 3: Implement** `TechniqueModal.jsx`, `AreaPage.jsx` (with `TechniqueChip`), `Overview.jsx`, rewrite `App.jsx`, delete `src/treeLayout.js`.
- [ ] **Step 4: Run** `pnpm test` — Expected: all pass. Run `pnpm build` — Expected: succeeds, and `grapplemap` still appears only as a separate lazy chunk.
- [ ] **Step 5: Manual check** with `pnpm dev` at 1280 px and 360 px width (devtools): overview → card → chip → popup → Back closes popup → Back returns to overview; `#belts` page is light-themed; search "leg locks" and "befreiung" (DE); belt filter Purple dims cards with 0; no horizontal scroll at 360 px; Tab focus visible on chips and cards. Compare against the Tatami prototype.
- [ ] **Step 6: Update `.claude/CLAUDE.md`:** Navigation paragraph (hash routes `""`, `#<area>`, `#<area>/<tech-slug>`, `#belts`; no `page` state), Technique tree section (data shape with area `id`s, three levels, `techniqueMap.js` helpers instead of `treeLayout.js` pipeline, `Overview`/`AreaPage`/`TechniqueModal`), theme note (Tatami tokens; `ACCENT` gone).
- [ ] **Step 7: Commit**

```bash
git add -A src .claude/CLAUDE.md
git commit -m "feat: replace SVG tree with overview cards and grouped technique chips"
```
