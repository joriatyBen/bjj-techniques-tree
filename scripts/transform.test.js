import { test, expect } from "vitest";
import { trimData, draftMapping } from "./transform.js";

// dbtojs emits v3(x,y,z); in our Node eval harness v3 returns [x,y,z].
const nodes = [
  { id: 0, position: [[[0, 0, 0]], [[1, 0, 0]]], tags: ["butterfly"] },
  { id: 1, position: [[[0, 1, 0]], [[1, 1, 0]]], tags: ["mount"] },
  { id: 2, position: [[[0, 2, 0]], [[1, 2, 0]]], tags: ["side_control"] },
];
const transitions = [
  {
    id: 12, from: { node: 0 }, to: { node: 1 },
    description: ["butterfly sweep", "more text"],
    tags: ["sweep"],
    frames: [[[[0, 0, 0]], [[1, 0, 0]]], [[[0, 1, 0]], [[1, 1, 0]]]],
  },
  {
    id: 20, from: { node: 2 }, to: { node: 1 },
    description: ["mount escape"],
    tags: [],
    frames: [[[[0, 2, 0]], [[1, 2, 0]]], [[[0, 1, 0]], [[1, 1, 0]]]],
  },
];

test("trimData keeps ids, name (first description line), tags, frames, endpoints", () => {
  const out = trimData(nodes, transitions);
  expect(out.transitions).toHaveLength(2);
  const t = out.transitions[0];
  expect(t.id).toBe(12);
  expect(t.name).toBe("butterfly sweep");
  expect(t.tags).toEqual(["sweep"]);
  expect(t.from).toBe(0);
  expect(t.to).toBe(1);
  expect(t.frames).toHaveLength(2);
  expect(t.frames[0]).toEqual([[[0, 0, 0]], [[1, 0, 0]]]);
});

test("trimData keeps positions with id, coords, and tags", () => {
  const out = trimData(nodes, transitions);
  expect(out.positions).toHaveLength(3);
  expect(out.positions[1]).toEqual({ id: 1, coords: [[[0, 1, 0]], [[1, 1, 0]]], tags: ["mount"] });
});

test("draftMapping matches via the tags of a transition's endpoint positions", () => {
  const data = trimData(nodes, transitions);
  const map = draftMapping(["Butterfly Guard", "Mount", "Nonexistent"], data);
  expect(map["Butterfly Guard"]).toEqual([12]);      // from-position tagged butterfly
  expect(map["Mount"].sort()).toEqual([12, 20]);     // both transitions touch mount
  expect(map["Nonexistent"]).toEqual([]);
});

test("draftMapping matches a multi-word tag contained in the technique slug", () => {
  const data = trimData(nodes, transitions);
  // "Reverse Side Control" -> slug "reverse_side_control" contains the tag
  // "side_control" even though no single word equals it (and no "mount" word
  // to spuriously pull in transition 12).
  const map = draftMapping(["Reverse Side Control"], data);
  expect(map["Reverse Side Control"]).toEqual([20]);
});
