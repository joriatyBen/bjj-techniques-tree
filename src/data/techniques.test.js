import tree from "./techniques.js";
import descriptions from "./descriptions.js";
import mapping from "./grapplemapMapping.js";

// Task 2 replaces this with: import { slugify } from "../techniqueMap.js";
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const leaves = [];
const walk = (node, depth) => (node.c ? node.c.forEach((ch) => walk(ch, depth + 1)) : leaves.push({ ...node, depth }));
walk(tree, 0);
const names = leaves.map((l) => l.n);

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
  expect(new Set(names).size).toBe(names.length);
  expect(new Set(names.map(slugify)).size).toBe(names.length);
});

test("every technique has en+de description and a mapping key; no extra keys", () => {
  const sorted = [...names].sort();
  expect(Object.keys(descriptions.en).sort()).toEqual(sorted);
  expect(Object.keys(descriptions.de).sort()).toEqual(sorted);
  expect(Object.keys(mapping).sort()).toEqual(sorted);
});

test("spot checks from spec", () => {
  expect(leaves.length).toBe(148);
  expect(names).not.toContain("Rape Choke");
  expect(mapping["Turtle"].length).toBeGreaterThanOrEqual(141); // union of Turtle Position + Turtle Escapes
  expect(descriptions.en["Back Take from North-South"]).toMatch(/north-south/i); // old back-mount "North South"
  expect(descriptions.en["North South"]).not.toBe(descriptions.en["Back Take from North-South"]); // old "North South Position"
});
