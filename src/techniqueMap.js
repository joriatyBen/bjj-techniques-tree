// Pure helpers for the technique map: filtering, slugs, hash routes, belt counts.
// Tree shape: see src/data/techniques.js (root → areas with `id` → optional groups → techniques).

export const AREA_IDS = ["standing", "positions", "sweeps", "passes", "escapes", "submissions"];
const BELT_KEYS = ["W", "B", "P", "Br", "Bk"];
const BELTS_ROUTE = "belts";

export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Areas whose children are techniques directly get one group with name null.
function groupsOf(area) {
  return area.c.every((ch) => !ch.c) ? [{ name: null, techniques: area.c }] : area.c.map((g) => ({ name: g.n, techniques: g.c }));
}

// A query matching the area or group name keeps all of its techniques.
export function filterArea(area, areaName, query, belt) {
  const q = query.trim().toLowerCase();
  const matches = (text) => text != null && text.toLowerCase().includes(q);
  const areaHit = q === "" || matches(areaName);
  return groupsOf(area)
    .map(({ name, techniques }) => {
      const groupHit = areaHit || matches(name);
      return { name, techniques: techniques.filter((t) => (!belt || t.b === belt) && (groupHit || matches(t.n))) };
    })
    .filter((g) => g.techniques.length > 0);
}

export function beltCounts(techniques) {
  const counts = Object.fromEntries(BELT_KEYS.map((k) => [k, 0]));
  for (const t of techniques) counts[t.b]++;
  return counts;
}

export function parseHash(hash) {
  const [first, second] = hash.replace(/^#/, "").split("/");
  if (first === BELTS_ROUTE) return { view: "belts" };
  if (AREA_IDS.includes(first)) return { view: "area", area: first, tech: second || null };
  return { view: "overview" };
}

export function findTechnique(area, techSlug) {
  if (!techSlug) return null;
  return groupsOf(area).flatMap((g) => g.techniques).find((t) => slugify(t.n) === techSlug) ?? null;
}
