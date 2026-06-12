import { useState } from "react";
import BeltRequirements from "./BeltRequirements.jsx";
import TechniqueViewer from "./TechniqueViewer.jsx";
import i18n from "./i18n.js";
import { BELTS, BG, SURFACE, SURFACE2, BORDER, TEXT, TEXT_MUTED, ACCENT, FF, FF_DISPLAY } from "./theme.js";
import tree from "./data/techniques.js";
import descriptions from "./data/descriptions.js";
import { NODE_W, ROOT_W, filterTree, layoutNode, flat, lines, maxD } from "./treeLayout.js";

// Attach a unique path string to each node and strip children of collapsed nodes.
function pruneCollapsed(node, collapsedSet, path = "") {
  const key = path ? `${path}/${node.n}` : node.n;
  if (collapsedSet.has(key) && node.c) {
    return { ...node, c: undefined, _collapsed: true, _path: key };
  }
  if (!node.c) return { ...node, _path: key };
  return { ...node, _path: key, c: node.c.map(ch => pruneCollapsed(ch, collapsedSet, key)) };
}

// Seed the initial collapsed set: collapse all branch nodes at depth >= 2.
function collectDeepBranches(node, path = "", depth = 0, result = new Set()) {
  const key = path ? `${path}/${node.n}` : node.n;
  if (node.c && node.c.length > 0) {
    if (depth >= 1) { result.add(key); return result; } // don't recurse into collapsed subtree
    node.c.forEach(ch => collectDeepBranches(ch, key, depth + 1, result));
  }
  return result;
}

export default function App() {
  const [page, setPage] = useState("tree");
  const [lang, setLang] = useState("en");
  const [search, setSearch] = useState("");
  const [beltFilter, setBeltFilter] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [collapsed, setCollapsed] = useState(() => collectDeepBranches(tree));
  const [selectedNode, setSelectedNode] = useState(null);
  const t = i18n[lang];
  const desc = descriptions[lang] || descriptions.en;

  const toggleNode = (path) =>
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });

  if (page === "belts") return <BeltRequirements lang={lang} onBack={() => setPage("tree")} onLangChange={setLang} />;

  const filtered = filterTree(tree, search, beltFilter) || { ...tree, c: [] };
  // When searching, ignore collapse so results are always visible
  const pruned = search ? filtered : pruneCollapsed(filtered, collapsed);
  const root = layoutNode(pruned, 15, 15, 0);
  const allN = flat(root);
  const allL = lines(root);
  const depth = maxD(filtered);
  const totalW = 15 + ROOT_W + 35 + depth * (NODE_W + 35) + 30;
  const totalH = root.blockH + 40;

  return (
    <div style={{ fontFamily: FF, background: BG, minHeight: "100vh", color: TEXT }}>

      {/* ── HEADER ── */}
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: BG,
        borderBottom: `1px solid ${BORDER}`,
      }}>
        {/* Top row: title / search / actions */}
        <div style={{
          padding: "10px 16px 10px",
          display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
          borderBottom: `1px solid ${BORDER}`,
        }}>
          {/* Title with gold accent bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginRight: "auto" }}>
            <div style={{ width: 3, height: 26, background: ACCENT, borderRadius: 2, flexShrink: 0 }} />
            <h1 style={{
              fontFamily: FF_DISPLAY, fontSize: 21, fontWeight: 800,
              letterSpacing: "0.05em", textTransform: "uppercase",
              margin: 0, lineHeight: 1, color: TEXT,
            }}>{t.title}</h1>
          </div>

          {/* Search box */}
          <div style={{ position: "relative", flex: "1 1 160px", maxWidth: 280 }}>
            <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", opacity: 0.35, pointerEvents: "none" }}
              width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={TEXT} strokeWidth={2.5} strokeLinecap="round">
              <circle cx={11} cy={11} r={8} /><line x1={21} y1={21} x2={16.65} y2={16.65} />
            </svg>
            <input
              type="text" placeholder={t.searchPlaceholder}
              value={search} onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "6px 10px 6px 30px",
                borderRadius: 8, border: `1px solid ${BORDER}`,
                background: SURFACE2, color: TEXT,
                fontSize: 13, fontFamily: FF, outline: "none",
              }}
            />
          </div>

          {/* Expand / collapse all toggle */}
          <button
            onClick={() => setCollapsed(collapsed.size === 0 ? collectDeepBranches(tree) : new Set())}
            style={{
              padding: "6px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              cursor: "pointer", border: `1px solid ${BORDER}`,
              background: SURFACE2, color: TEXT, fontFamily: FF,
              whiteSpace: "nowrap",
            }}
          >{collapsed.size === 0 ? t.collapseAll : t.expandAll}</button>

          {/* Belt requirements button */}
          <button onClick={() => setPage("belts")} style={{
            padding: "6px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: "pointer", border: `1px solid ${BORDER}`,
            background: SURFACE2, color: TEXT, fontFamily: FF,
            whiteSpace: "nowrap",
          }}>{t.beltRequirementsBtn}</button>

          {/* Language toggle */}
          <div style={{ display: "flex", gap: 2 }}>
            {["en", "de"].map(l => (
              <button key={l} onClick={() => setLang(l)} style={{
                padding: "5px 9px", borderRadius: 6, fontSize: 10, fontWeight: 700,
                cursor: "pointer", fontFamily: FF, textTransform: "uppercase",
                border: lang === l ? `1px solid ${ACCENT}` : `1px solid ${BORDER}`,
                background: lang === l ? ACCENT + "22" : "transparent",
                color: lang === l ? ACCENT : TEXT_MUTED,
                letterSpacing: "0.06em",
              }}>{l}</button>
            ))}
          </div>
        </div>

        {/* Belt filter row */}
        <div style={{
          padding: "7px 16px",
          display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap",
        }}>
          <span style={{
            fontSize: 10, color: TEXT_MUTED, textTransform: "uppercase",
            letterSpacing: "0.08em", fontWeight: 600, flexShrink: 0, marginRight: 2,
          }}>{t.filterByBelt}</span>

          <button onClick={() => setBeltFilter(null)} style={{
            padding: "3px 11px", borderRadius: 20, fontSize: 11, fontWeight: 600,
            cursor: "pointer", fontFamily: FF, whiteSpace: "nowrap",
            border: !beltFilter ? `1px solid ${ACCENT}` : `1px solid ${BORDER}`,
            background: !beltFilter ? ACCENT + "22" : "transparent",
            color: !beltFilter ? ACCENT : TEXT_MUTED,
          }}>{t.all}</button>

          {Object.entries(BELTS).map(([k, v]) => {
            const active = beltFilter === k;
            return (
              <button key={k} onClick={() => setBeltFilter(active ? null : k)} style={{
                padding: "3px 11px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                cursor: "pointer", fontFamily: FF, whiteSpace: "nowrap",
                border: active ? `1px solid ${v.color}` : `1px solid ${v.color}55`,
                background: active ? v.color : v.color + "1a",
                color: active ? v.text : (k === "W" || k === "Bk" ? "#8b90a0" : v.color),
              }}>{t.belts[k]}</button>
            );
          })}

          {/* Legend — pushed right, hidden on very small screens */}
          <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
            {Object.entries(BELTS).map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: 2,
                  background: v.color, border: `1px solid ${v.border}`,
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 9.5, color: TEXT_MUTED }}>{t.belts[k]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SVG TREE ── */}
      <div style={{ overflow: "auto", maxHeight: "calc(100vh - 106px)" }}>
        <svg
          width={Math.max(totalW, 700)}
          height={Math.max(totalH, 300)}
          style={{ display: "block" }}
        >
          {/* Subtle dot-grid background */}
          <defs>
            <pattern id="dotgrid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.8" fill="#1c2133" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dotgrid)" />

          {/* Connection curves */}
          {allL.map((l, i) => {
            const mx = l.x1 + (l.x2 - l.x1) * 0.5;
            return (
              <path key={i}
                d={`M${l.x1},${l.y1} C${mx},${l.y1} ${mx},${l.y2} ${l.x2},${l.y2}`}
                fill="none" stroke="#2a3458" strokeWidth={1.5} opacity={0.65}
              />
            );
          })}

          {/* Nodes */}
          {allN.map((nd, i) => {
            const isRoot = nd.depth === 0;
            const isBranch = !!(nd.lc || nd._collapsed);
            const isLeaf = !isBranch;
            const belt = nd.b ? BELTS[nd.b] : null;

            const nodeBg = isRoot ? ACCENT : belt ? belt.color + "18" : SURFACE2;
            const nodeStroke = isRoot ? ACCENT : belt ? belt.color + "55" : BORDER;
            const textCol = isRoot ? "#111827" : TEXT;

            const fs = nd.n.length > 26 ? 7.5 : nd.n.length > 20 ? 8.5 : nd.n.length > 14 ? 9.5 : 10.5;
            const label = nd.n.length > 30 ? nd.n.slice(0, 28) + "\u2026" : nd.n;
            const matched = search && nd._matched;

            return (
              <g key={i}
                onClick={() => { if (!isRoot) setSelectedNode(nd); }}
                onMouseEnter={e => {
                  if (nd.n.length > 22 || nd.b) setTooltip({
                    text: nd.n + (belt ? ` \u2014 ${t.belts[nd.b]} ${t.belt}` : ""),
                    x: e.clientX, y: e.clientY,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: isRoot ? "default" : "pointer" }}
              >
                {/* Node background rect */}
                <rect
                  x={nd.x} y={nd.y - 11} width={nd.w} height={22}
                  rx={isRoot ? 8 : 5}
                  fill={matched ? (belt ? belt.color + "35" : ACCENT + "25") : nodeBg}
                  stroke={matched ? (belt ? belt.color : ACCENT) : nodeStroke}
                  strokeWidth={matched ? 1.5 : 1}
                />

                {/* Belt color left accent strip */}
                {belt && !isRoot && (
                  <rect
                    x={nd.x} y={nd.y - 11} width={5} height={22}
                    fill={belt.color}
                    style={{ clipPath: "inset(0 0 0 0 round 5px 0 0 5px)" }}
                  />
                )}

                {/* Label */}
                <text
                  x={nd.x + (isRoot ? nd.w / 2 : (belt ? 11 : 8))}
                  y={nd.y + 3.5}
                  textAnchor={isRoot ? "middle" : "start"}
                  fontSize={isRoot ? 11.5 : fs}
                  fontWeight={isRoot ? 800 : isLeaf ? 400 : 600}
                  fontFamily={isRoot ? FF_DISPLAY : FF}
                  fill={textCol}
                  letterSpacing={isRoot ? "0.05em" : "0"}
                >{label}</text>

                {/* Expand / collapse chevron for branch nodes */}
                {isBranch && !isRoot && (
                  <g
                    onClick={e => { e.stopPropagation(); toggleNode(nd._path); }}
                    style={{ cursor: "pointer" }}
                  >
                    <rect x={nd.x + nd.w - 18} y={nd.y - 11} width={18} height={22}
                      fill="transparent" />
                    <text
                      x={nd.x + nd.w - 7} y={nd.y + 3.5}
                      textAnchor="middle" fontSize={7}
                      fill={TEXT_MUTED} style={{ pointerEvents: "none", userSelect: "none" }}
                    >{nd._collapsed ? "▶" : "▼"}</text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* ── TOOLTIP ── */}
      {tooltip && !selectedNode && (
        <div style={{
          position: "fixed",
          left: tooltip.x + 14, top: tooltip.y - 36,
          background: SURFACE2, color: TEXT,
          border: `1px solid ${BORDER}`,
          padding: "6px 12px", borderRadius: 8,
          fontSize: 12, fontFamily: FF,
          pointerEvents: "none", zIndex: 100,
          whiteSpace: "nowrap", maxWidth: 360,
          boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
        }}>{tooltip.text}</div>
      )}

      {/* ── DESCRIPTION MODAL ── */}
      {selectedNode && (() => {
        const nd = selectedNode;
        const belt = nd.b ? BELTS[nd.b] : null;
        const text = desc[nd.n];
        return (
          <div
            onClick={() => setSelectedNode(null)}
            style={{
              position: "fixed", inset: 0, zIndex: 200,
              background: "rgba(0,0,0,0.65)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: 16,
            }}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                background: SURFACE, border: `1px solid ${BORDER}`,
                borderRadius: 14, padding: "20px 24px",
                maxWidth: 520, width: "100%",
                boxShadow: "0 8px 40px rgba(0,0,0,0.7)",
              }}
            >
              {/* Header: name + belt badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                {belt && (
                  <span style={{
                    padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700,
                    background: belt.color, color: belt.text, flexShrink: 0,
                  }}>{t.belts[nd.b]}</span>
                )}
                <span style={{
                  fontFamily: FF_DISPLAY, fontSize: 20, fontWeight: 800,
                  letterSpacing: "0.04em", textTransform: "uppercase",
                  lineHeight: 1.2, color: TEXT,
                }}>{nd.n}</span>
              </div>

              {/* Technique animation */}
              <TechniqueViewer techniqueName={nd.n} />

              {/* Description */}
              <p style={{
                fontSize: 14, lineHeight: 1.65, color: TEXT_MUTED,
                margin: 0,
              }}>{text || t.noDescription}</p>

              {/* Close button */}
              <button
                onClick={() => setSelectedNode(null)}
                style={{
                  marginTop: 16, padding: "7px 20px", borderRadius: 8,
                  fontSize: 12, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${BORDER}`, background: SURFACE2,
                  color: TEXT, fontFamily: FF, width: "100%",
                }}
              >{t.close}</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
