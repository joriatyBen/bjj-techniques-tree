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
