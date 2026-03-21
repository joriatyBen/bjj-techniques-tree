export const NODE_H = 24;
export const V_GAP = 2;
export const NODE_W = 160;
export const ROOT_W = 120;

export function countLeaves(node) {
  if (!node.c || node.c.length === 0) return 1;
  return node.c.reduce((s, ch) => s + countLeaves(ch), 0);
}

export function filterTree(node, q, beltFilter) {
  const lower = q.toLowerCase();
  const nameMatch = !q || node.n.toLowerCase().includes(lower);
  const beltMatch = !beltFilter || node.b === beltFilter;
  let filteredC = null;
  if (node.c) {
    const fc = node.c.map(ch => filterTree(ch, q, beltFilter)).filter(Boolean);
    if (fc.length > 0) filteredC = fc;
  }
  if ((nameMatch && (!beltFilter || beltMatch || !node.b)) || filteredC) {
    return { ...node, c: filteredC || undefined, _matched: q && nameMatch };
  }
  return null;
}

export function layoutNode(node, x, yStart, depth) {
  const isRoot = depth === 0;
  const w = isRoot ? ROOT_W : NODE_W;
  const leaves = countLeaves(node);
  const blockH = leaves * NODE_H + (leaves - 1) * V_GAP;
  const midY = yStart + blockH / 2;
  const result = { ...node, x, y: midY, w, blockH, depth };
  if (node.c && node.c.length > 0) {
    let cy = yStart;
    result.lc = [];
    for (const ch of node.c) {
      const child = layoutNode(ch, x + w + 35, cy, depth + 1);
      result.lc.push(child);
      cy += child.blockH + V_GAP;
    }
  }
  return result;
}

export function flat(n) {
  const out = [n];
  if (n.lc) n.lc.forEach(c => out.push(...flat(c)));
  return out;
}

export function lines(n) {
  const ls = [];
  if (n.lc) {
    for (const c of n.lc) {
      ls.push({ x1: n.x + n.w, y1: n.y, x2: c.x, y2: c.y });
      ls.push(...lines(c));
    }
  }
  return ls;
}

export function maxD(node) {
  if (!node.c || node.c.length === 0) return 0;
  return 1 + Math.max(...node.c.map(maxD));
}
