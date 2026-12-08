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
  expect(gs).toHaveLength(1);
  expect(gs[0].name).toBeNull();
  expect(gs[0].techniques).toHaveLength(7);
});

test("query is trimmed, case-insensitive, literal", () => {
  expect(flat(filterArea(area("submissions"), "Submissions", "  D'ARCE ", null))).toEqual(["Brabo / D'arce Choke"]);
  expect(flat(filterArea(area("positions"), "Positionen", "50/50", null))).toEqual(["50/50 Guard"]);
  expect(filterArea(area("sweeps"), "Sweeps", "(", null)).toEqual([]);
});

test("group-name match returns the whole group", () => {
  const gs = filterArea(area("submissions"), "Submissions", "leg locks", null);
  expect(gs.map((g) => g.name)).toEqual(["Leg Locks"]);
  expect(gs[0].techniques).toHaveLength(7);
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
  expect(parseHash("#submissions/kimura-gyaku-ude-garami"))
    .toEqual({ view: "area", area: "submissions", tech: "kimura-gyaku-ude-garami" });
});

test("findTechnique", () => {
  expect(findTechnique(area("standing"), "double-leg")).toEqual({ n: "Double Leg", b: "W" });
  expect(findTechnique(area("standing"), "nope")).toBeNull();
  expect(findTechnique(area("standing"), null)).toBeNull();
});

test("AREA_IDS matches the tree", () => {
  expect(AREA_IDS).toEqual(tree.c.map((a) => a.id));
});
