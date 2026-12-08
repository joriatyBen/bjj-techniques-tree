# Technique Map Redesign — Design

**Date:** 2026-12-08
**Status:** Approved and implemented 2026-12-08 (merged into `grapplemap-animations`). Review minors also fixed; see git log.

## Intent

The map is for **orientation**: BJJ practitioners open it to understand what the
art contains and where a technique belongs. Today it fails at that in two ways:

1. **Content** reads like an unsorted scrape: an 18-item "Uncategorized" bucket,
   misplaced techniques (Turtle under Open Guard, 50/50 under Closed Guard,
   Kimura/Americana under "Elbow Lock"), duplicates (Keylock = Americana,
   Armbar = Juji-gatame, "Joint Locks" twice), category labels posing as
   techniques ("Air Chokes", "Submission Hold"), and non-techniques (Diseases,
   Conditioning).
2. **UI** is a sideways SVG tree with 7.5–10.5 px text, names truncated at 30
   chars, branch nodes that open an empty modal, tiny 18 px expand targets, and
   horizontal scrolling on phones.

Success: someone new to BJJ lands on the page and within seconds sees the six
areas BJJ is made of, then finds any technique in two clicks, on desktop or
phone.

## Goals

- Clean taxonomy, organised **by technique type**, max three levels:
  area → group → technique. Every technique appears exactly once.
- Landing page of **overview cards**, one per area.
- Area page of **grouped chips** (group headings, techniques as wrapped chips).
- Keep: technique popup (description + GrappleMap animation), search, belt
  filter, Belt Requirements page, EN/DE toggle.

## Non-goals

- Re-evaluating belt levels. Each technique keeps its current `b`; a merged
  technique keeps the survivor's belt.
- Adding new techniques (e.g. Toreando, Leg Drag are missing; separate task).
- Translating technique/group names to German (still English-only, as today).
- Position-based view ("what can I do from mount"). Possible later as a
  "from: guard, mount" line in the popup.

## Anti-goals

- A surviving technique losing its description or curated GrappleMap
  transitions through a rename or merge. (Text of merged-away entries is
  discarded on purpose; see Key migration.)
- A new routing or state library for two screens.
- Keeping the old SVG tree around as a second view.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **1 (picked)** | Replace tree view with cards + area page; open area kept in URL hash | One layout everywhere; deletes the SVG tree code |
| 2 | Cards plus old tree as a "full map" toggle | Two views to maintain; the tree stays unreadable |
| 3 | Cards with react-router | Real routes, but a dependency for two screens; hash covers it |

Earlier picks in the conversation: taxonomy by technique type (over by
position, which would duplicate techniques and need tags instead of a tree);
overview cards (over readable tree or vertical outline); grouped chips inside an
area (over a mini tree per area).

## Design

### Screens

**Overview** (`#` empty): header (title, search, Belt Requirements, EN/DE),
belt filter row, then a responsive grid of six cards. Each card: area name,
one-line intro (i18n, EN+DE), technique count (respects the belt filter),
and a thin **belt bar**: one segment per belt level, width proportional to
that level's technique count in the area. Click → area page.

```
┌ Standing ──────┐ ┌ Positions ─────┐ ┌ Sweeps ────────┐
│ Takedowns,     │ │ Guards, pins,  │ │ Bottom to top  │
│ pulls, grips   │ │ back, turtle   │ │                │
│ 22 techniques  │ │ 46             │ │ 13             │
└────────────────┘ └────────────────┘ └────────────────┘
(Passes, Escapes, Submissions below; 1 column on phones)
```

**Area page** (`#submissions`): breadcrumb `BJJ › Submissions`, intro line,
then for each group a heading and its techniques as wrapped chips. Each chip
shows a small belt dot and the full name (no truncation). An area with no
groups (Passes, Escapes) shows its chips without a heading. Click chip →
existing popup.

```
BJJ › Submissions
Ending it: chokes, joint locks, cranks.
CHOKES
[● Rear Naked Choke] [● Triangle Choke] [● Guillotine] [● Arm Triangle] …
ARM LOCKS
[● Armbar / Juji-gatame] [● Kimura] [● Americana] [● Omoplata] …
```

**Navigation:** all screen state lives in `location.hash`, read by one
`hashchange` listener; no router library, and the old `page` / `selectedNode`
state goes away. *(Builder-check call.)*

| Hash | Screen |
|---|---|
| `` (empty) | Overview |
| `#submissions` | Area page |
| `#submissions/kimura-gyaku-ude-garami` | Area page with technique popup open |
| `#belts` | Belt Requirements |

So phone Back closes the popup first, then returns to the overview; areas and
techniques are linkable. Closing the popup = `history.back()` when it was
opened in-app, else set hash to the area.

**Search:** global. A non-empty query replaces the current screen with results
grouped by area (same chip layout, area names as headings). Clearing the query
returns to where you were. A query matching an **area or group name** returns
all techniques under it ("leg locks" → every leg lock), so `filterTree` gains
"matched parent includes all its children". *(Builder-check call.)*

**Area names** are translated (EN/DE) via i18n, keyed by a fixed slug
(`standing`, `positions`, `sweeps`, `passes`, `escapes`, `submissions`); the
area nodes in `techniques.js` carry that slug as `id`. The hash uses the slug,
never the display name. Group and technique names stay English.
*(Builder-check call.)*

**Belt filter:** hides chips that don't match; groups left empty are hidden;
card counts update. Area cards with zero matches are greyed out, not hidden.

**Removed:** SVG tree, collapse state, expand/collapse-all button, chevrons,
hover tooltip, duplicate belt legend (filter chips already show the colours),
modal on category nodes (categories are no longer clickable).

### Data

`src/data/techniques.js` keeps its `{ n, b, c }` shape. Root → 6 areas → groups
(optional) → techniques. Areas and groups carry no `b`. Area order is fixed:
Standing, Positions, Sweeps, Passes, Escapes, Submissions.

Area intros live in `i18n.js` (`areas: { standing: "…", … }`) in EN and DE.

**Key migration.** `descriptions.js` (en + de) and `grapplemapMapping.js` are
keyed by technique name. Every rename, merge and drop below must be applied to
both files:

- **Rename:** move the entry to the new key.
- **Merge** (A into B): B keeps its own description unchanged; A's text is
  discarded (no rewriting of descriptions in this task); GrappleMap transition
  arrays are unioned (deduplicated) into B; A is deleted.
  *(Builder-check call.)*
- **Drop:** delete the entry from both files.
- Category descriptions (e.g. "Chokes", "Open Guard") stay unused but can be
  deleted; builder's call.

A vitest check guards this: every leaf in `techniques.js` has an `en` and a
`de` description and a key in `grapplemapMapping.js`, and no technique name
appears twice.

### Proposed taxonomy

`←` marks where it came from or what it merges. Belt in brackets.
Items once marked for domain review were confirmed by the owner on 2026-12-08.

**STANDING** — *The fight starts on the feet.*
- **Takedowns:** Double Leg [W], Single Leg [W], O Soto Gari [W], O Goshi [W],
  Seoi Nage [B], Tani Otoshi [B], Sprawl [W] ← Escapes
- **Guard Pulls:** Pulling Guard [W], Jump To Guard [P]
- **Grips & Clinch:** Collar Tie [W], Overhook [W], Underhook [W],
  Pinch Grip Tie [B], Front Bear Hug [W], Rear Bear Hug [W], Gable Grip [W],
  S-Grip [W], Figure Four Grip [W] ← "Figure Four Hold",
  Calm Hand Grip (5 finger) [W], 4 Finger Grip [B], Biceps Control [B] ←
  Uncategorized, Nelson Hold [B] ← Uncategorized

**POSITIONS** — *Where you are on the mat: guards, pins, back, turtle.*
- **Closed Guard:** Closed Guard [W] ← "Basic Closed Guard", High Guard [B] ←
  Open Guard, Rubber Guard [P], Meat Hook [P] ← "The Meat Hook",
  New School [P] ← "The New School", Shawn Williams Guard [P],
  Prison Guard [P] ← Uncategorized
- **Open Guard:** Open Guard [W] ← "Standard Open Guard", Sitting Guard [B] ←
  "Sitting Open Guard" + merges "Sit-up Guard", Butterfly Guard [B],
  De La Riva Guard [B], Spider Guard [B], Lasso Guard [B], Cross Guard [P],
  Criss Guard [P], Grasshopper Guard [P], Octopus Guard [P], Leghook Guard [P],
  Upside Down Guard [P], X-Guard [P] ← Half Guard, 50/50 Guard [P] ← Closed
  Guard, Donkey Guard [Bk] ← Closed Guard
- **Half Guard:** Half Guard [W] ← "Standard", Half Butterfly [B], Z-Guard [B],
  Sitting Half Guard [B], Deep Half Guard [P], Double Triangle Half Guard [P] ←
  "Double Triangle" (renamed so it isn't confused with the choke), Instep Guard [P]
- **Top Pins:** Mount [W] ← "Full Mount", S-Mount [B], Grapevine Mount [W] ←
  "Full Hooks", Cowboy Walk (from Mount) [B] ← Uncategorized,
  Side Control [W] ← "Side Control / Side Mount" + merges "Cross Side Position",
  Scarf Hold / Kesa Gatame [W], North South [W] ← "North South Position",
  Knee On Belly [W] ← Uncategorized, Wrestler's Cradle [B] ← Escapes
- **Back:** Back Control [W] ← "Back Mount" + merges "From Behind", "From Back",
  Body Lock [B], Body Triangle [P] + merges "Body Lock / Body Triangle",
  Back Take from Front [B] ← "From Front",
  Back Take from Turtle [B] ← "Over Turtle" + merges "Turtle Attacks",
  Back Take from North-South [B] ← "North South" (back-mount child)
- **Turtle:** Turtle [W] ← "Turtle Position" + merges "Turtle Escapes",
  Crucifix [P] ← Neck Cranks

**SWEEPS** — *Getting from bottom to top.*
- **From Closed Guard:** Scissor Sweep [W], Hip Bump Sweep [W],
  Flower Sweep [B] + merges "Pendulum Sweep",
  Kimura Sweep [B]
- **From Open Guard:** Elevator Sweep [B], Sit-up Guard Sweep [B],
  Foot Lift Sweep [B], Knee Grip Sweep [B], Shin Sweep [B],
  Spider Guard Sweep [P]
- **From Half Guard:** Old School Sweep [P], Reverse Sweep [P]

**PASSES** — *Getting past the legs.* (no groups)
Knee Slide Guard Pass [W], Stack Pass [B], Arm Behind Back Pass [P],
Cart Wheel Guard Pass [P], Margarida Guard Pass [P],
Walid Ismail Butterfly Guard Pass [P], No-Hand Pass [Br]

**ESCAPES** — *Getting out from underneath.* (no groups)
Bridge and Roll / Upa [W], Hook and Roll (from Side Mount) [W],
Wrestler's Sit Out (from Turtle) [W], Climb the Ladder [B], Jail Break [B],
Monkey Roll [P], Cartwheel [P], Wheelbarrow Escape [P]

**SUBMISSIONS** — *Ending it: chokes, joint locks, cranks.*
- **Chokes:** Rear Naked Choke / Mata Leon [W], Triangle Choke [W],
  Guillotine Choke [W], Cross Choke [W], Arm Triangle Choke [B], Ezequiel [B],
  Clock Choke / Okuri Eri Jime [B] + merges "Standard Clock Choke",
  Reverse Clock Choke [P], Gable Grip Choke [B], Arm Trap Triangle [P] ←
  Uncategorized, Anaconda Choke [P], Brabo / D'arce Choke [P],
  Baseball / Watts Choke [P], Loop Choke [P], North-South Choke [P],
  Peruvian Necktie [P], Gator Roll Choke [P], Gift Wrap Choke [P],
  Ninja Gi Choke [P], Shaolin Gi Choke [P], Sneaky Lapel Choke [P],
  Von Flue Choke [P], Paper Cutter / Gut Wrench [P] ← Neck Cranks,
  Cervical Choke [Br], Gogoplata [Br], Locoplata [Br],
  Kervat / Monty Python [Br], Gearlock [Br],
  Throat Push Choke [W] ← "Rape Choke"
- **Arm Locks:** Armbar / Juji-gatame [W] ← "Cross Armlock / Juji-gatame" +
  merges "Armbar", Kimura / Gyaku Ude-garami [W], Americana [W] ←
  "Americana Lock" + merges "Keylock / Bent Armlock", Omoplata /
  Sankaku-garami [B], Hammerlock [B], Chicken Wing [B], Flying Armbar [P],
  Paintbrush Arm Lock [P] ← Uncategorized, Wrist Lock [P] ← "Wrist Locks",
  Elvis Armbar [Br], Migliarese Armbar [Br], Biceps Slicer [Br]
- **Leg Locks:** Straight Ankle Lock [B] ← "Ankle Lock" + merges
  "Achilles Lock", Kneebar [Br], Toe Hold [Br], Heel Hook [Br],
  Calf Crank [Br] ← Uncategorized, Leg Slicer [Br], Banana Split [Br] ←
  Uncategorized
- **Neck & Spine:** Can Opener [B], Twister [Br], Cattle Catch [Br],
  Bas Rutten Neck Crank [Br], Boston Crab [Br]

**Dropped**
- Categories posing as techniques: Pain Compliance Hold, Pinning Hold,
  Submission Hold, Choke Hold, Joint Locks (×2), Head Locks, Air Chokes,
  Blood Chokes / Sleeper Hold, Gi Only Chokes, No Gi Only Chokes,
  Collar Chokes, Shoulder Lock (generic; its 3 transitions are dropped),
  Small Joint Manipulation
- Unclear back-mount variants: Reversed, Inverted, Side
- Vague/joke entries: Friendship Position, Ham Sandwich Submission,
  Scissor Me Timbers
- Not techniques: Ring Worm, Cauliflower Ears, Push-Ups, Sit-Ups, Jump Squats,
  Burpees
- Old category nodes that disappear with the new structure: Takedowns→Judo
  Techniques, Grappling Holds, Bear Hug, Clinch Hold, Grips, Mount, Full Mount,
  Back Mount, Elbow Lock, Armlocks, Locks, Spinal Locks / Cranks, Neck Cranks,
  Spine Crank / Spine Lock, Compression Locks, Uncategorized,
  Diseases & Injuries, Conditioning

### Visual design: "Tatami"

The look comes from the BJJ gym rather than generic UI: the page is a white
gi, area cards are mat tiles, red is the competition-area border line.
Replaces the current dark navy + gold theme **app-wide** (overview, area page,
popup, Belt Requirements) by changing the tokens in `theme.js`.

| Token | Hex | Use |
|---|---|---|
| gi | `#f1f2ee` | page background, with faint woven texture (two 1 px repeating gradients) |
| surface | `#ffffff` | chips, inputs, buttons, popup |
| ink | `#1d2a22` | body text |
| muted | `#5d6b62` | secondary text |
| line | `#d6dbd3` | borders |
| mat | `#2f6e4b` | card tiles, area/group headings, active toggles |
| red | `#c8352f` | mat border: card inner border, header bottom edge, group heading underline, breadcrumb, focus ring |

- **Cards:** mat-green tile, faint vertical straw texture, red inner border
  line inset from the edge (as on a competition mat). Text white / `#cfe3d5`.
- **Header:** near-white, 3 px red bottom edge.
- **Chips:** white, 1 px `line` border; hover = green outline. Belt dots get a
  thin dark ring so the white belt stays visible on white.
- **Popup:** white, green top edge. The GrappleMap canvas already clears to
  white, so the animation needs no change.
- **Belt colours** (`BELTS`) are unchanged.
- Fonts unchanged (Barlow Condensed display, Jost body).

## Constraints

- React 19 + Vite, inline styles, colours from `theme.js`. No new dependencies.
- Bundle: `grapplemap.json` stays lazy-loaded (unchanged).
- Mobile: no horizontal page scroll at 360 px width; tap targets ≥ 40 px tall.

## Left to the builder

- Component split (one file vs. `Overview.jsx` / `AreaPage.jsx`).
- Whether `treeLayout.js` is renamed; its layout functions (`layoutNode`,
  `flat`, `lines`, `maxD`, layout constants) are deleted, `filterTree` /
  `countLeaves` kept and tested.
- Technique slug format in the hash (lowercase, dashes; must be unique).
- Fine-tuning of spacing and sizes within the Tatami tokens; the prototype
  (`.superpowers/brainstorm/*/content/page-prototype-tatami.html`, not
  committed) is the visual reference.
- Whether the key migration is done by hand or a one-off script (script not
  committed).
- Removing now-unused i18n keys (`expandAll`, `collapseAll`) and updating
  `title` (e.g. "BJJ Technique Map") and CLAUDE.md's architecture section.
