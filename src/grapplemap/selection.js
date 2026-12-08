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
