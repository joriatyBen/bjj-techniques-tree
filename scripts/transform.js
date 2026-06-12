// Pure transforms from dbtojs output to the runtime data + draft mapping.
// dbtojs emits coordinates as v3(x,y,z); callers evaluate that file with a
// v3 stub returning [x,y,z], so positions/frames are already plain arrays here.

export function trimData(nodes, transitions) {
  const positions = nodes.map((n) => ({ id: n.id, coords: n.position }));
  const trimmedTransitions = transitions.map((t) => ({
    id: t.id,
    name: (t.description && t.description[0]) || `transition ${t.id}`,
    tags: t.tags || [],
    from: t.from.node,
    to: t.to.node,
    frames: t.frames,
  }));
  return { positions, transitions: trimmedTransitions };
}

// "Butterfly Guard" -> "butterfly_guard"; also yields the looser "butterfly".
function slugVariants(name) {
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const words = slug.split("_").filter(Boolean);
  const variants = new Set([slug, ...words]);
  return [...variants];
}

export function draftMapping(techniqueNames, data) {
  const map = {};
  for (const name of techniqueNames) {
    const variants = slugVariants(name);
    const ids = data.transitions
      .filter((t) => t.tags.some((tag) => variants.includes(tag)))
      .map((t) => t.id);
    map[name] = ids;
  }
  return map;
}
