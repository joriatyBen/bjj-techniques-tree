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
