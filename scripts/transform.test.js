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
