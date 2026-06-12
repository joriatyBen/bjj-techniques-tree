// Pure transforms from dbtojs output to the runtime data + draft mapping.
// dbtojs emits coordinates as v3(x,y,z); callers evaluate that file with a
// v3 stub returning [x,y,z], so positions/frames are already plain arrays here.

export function trimData(nodes, transitions) {
  const positions = nodes.map((n) => ({ id: n.id, coords: n.position, tags: n.tags || [] }));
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
  return { slug, words: new Set([slug, ...words]) };
}

// A GrappleMap tag matches a technique name when it equals a whole word/the full
// slug, or is a multi-word tag (>= 4 chars) contained in the slug
// (e.g. "side_control" inside "side_control_side_mount").
function tagMatches(tag, slug, words) {
  if (words.has(tag)) return true;
  if (tag.length >= 4 && slug.includes(tag)) return true;
  return false;
}

export function draftMapping(techniqueNames, data) {
  const posTags = new Map(data.positions.map((p) => [p.id, p.tags || []]));

  // Combined tag set for each transition: its own tags + both endpoints' tags.
  const transitionTags = data.transitions.map((t) => {
    const tags = new Set(t.tags);
    for (const tag of posTags.get(t.from) || []) tags.add(tag);
    for (const tag of posTags.get(t.to) || []) tags.add(tag);
    return { id: t.id, tags: [...tags] };
  });

  const map = {};
  for (const name of techniqueNames) {
    const { slug, words } = slugVariants(name);
    map[name] = transitionTags
      .filter((t) => t.tags.some((tag) => tagMatches(tag, slug, words)))
      .map((t) => t.id);
  }
  return map;
}
