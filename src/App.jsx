import { useState } from "react";
import BeltRequirements from "./BeltRequirements.jsx";
import i18n from "./i18n.js";

const BELTS = {
  W: { name: "White", color: "#e5e7eb", text: "#374151", border: "#9ca3af" },
  B: { name: "Blue", color: "#3b82f6", text: "#fff", border: "#2563eb" },
  P: { name: "Purple", color: "#8b5cf6", text: "#fff", border: "#7c3aed" },
  Br: { name: "Brown", color: "#92400e", text: "#fff", border: "#78350f" },
  Bk: { name: "Black", color: "#1f2937", text: "#fff", border: "#111827" },
};

// Belt indicates when the technique is typically introduced/becomes relevant
// Based on IBJJF rules, common curricula, and general BJJ pedagogy
const tree = {
  n: "BJJ Techniques", b: null,
  c: [
    { n: "Takedowns", c: [
      { n: "Double Leg", b: "W" }, { n: "Single Leg", b: "W" },
      { n: "Judo Techniques", b: "B", c: [
        { n: "O Soto Gari", b: "W" }, { n: "O Goshi", b: "W" },
        { n: "Tani Otoshi", b: "B" }, { n: "Seoi Nage", b: "B" }
      ]},
      { n: "Pulling Guard", b: "W" }, { n: "Jump To Guard", b: "P" }
    ]},
    { n: "Positions", c: [
      { n: "Guard", c: [
        { n: "Half Guard", c: [
          { n: "Standard", b: "W" }, { n: "Half Butterfly", b: "B" },
          { n: "Double Triangle", b: "P" }, { n: "Deep Half Guard", b: "P" },
          { n: "Z-Guard", b: "B" }, { n: "X-Guard", b: "P" },
          { n: "Sitting Half Guard", b: "B" }, { n: "Instep Guard", b: "P" }
        ]},
        { n: "Open Guard", c: [
          { n: "Butterfly Guard", b: "B" }, { n: "Cross Guard", b: "P" },
          { n: "De La Riva Guard", b: "B" }, { n: "Criss Guard", b: "P" },
          { n: "Grasshopper Guard", b: "P" }, { n: "Lasso Guard", b: "B" },
          { n: "Octopus Guard", b: "P" },
          { n: "Sitting Open Guard", b: "B" }, { n: "Spider Guard", b: "B" },
          { n: "Standard Open Guard", b: "W" }, { n: "Turtle Position", b: "W" },
          { n: "Upside Down Guard", b: "P" }, { n: "Basic Closed Guard", b: "W" },
          { n: "High Guard", b: "B" }, { n: "Leghook Guard", b: "P" }
        ]},
        { n: "Closed Guard", c: [
          { n: "The Meat Hook", b: "P" }, { n: "The New School", b: "P" },
          { n: "Rubber Guard", b: "P" }, { n: "Shawn Williams Guard", b: "P" },
          { n: "50/50 Guard", b: "P" }, { n: "Donkey Guard", b: "Bk" }
        ]}
      ]},
      { n: "Mount", c: [
        { n: "Full Mount", b: "W", c: [
          { n: "S-Mount", b: "B" }, { n: "Full Hooks", b: "W" }
        ]},
        { n: "Back Mount", b: "W", c: [
          { n: "From Back", b: "W" }, { n: "From Front", b: "B" },
          { n: "Body Lock", b: "B" }, { n: "Body Triangle", b: "P" },
          { n: "Reversed", b: "P" }, { n: "Inverted", b: "Br" },
          { n: "Side", b: "B" }, { n: "From Behind", b: "W" },
          { n: "Over Turtle", b: "B" }, { n: "North South", b: "B" }
        ]}
      ]},
      { n: "Side Control / Side Mount", b: "W", c: [
        { n: "Scarf Hold / Kesa Gatame", b: "W" }
      ]},
      { n: "North South Position", b: "W" }
    ]},
    { n: "Grappling Holds", c: [
      { n: "Bear Hug", b: "W", c: [
        { n: "Front Bear Hug", b: "W" }, { n: "Rear Bear Hug", b: "W" }
      ]},
      { n: "Clinch Hold", b: "W", c: [
        { n: "Collar Tie", b: "W" }, { n: "Overhook", b: "W" },
        { n: "Pinch Grip Tie", b: "B" }, { n: "Underhook", b: "W" }
      ]},
      { n: "Pain Compliance Hold", b: "B" }, { n: "Pinning Hold", b: "W" },
      { n: "Submission Hold", b: "W" }, { n: "Choke Hold", b: "W" },
      { n: "Joint Locks", b: "W" }
    ]},
    { n: "Grips", c: [
      { n: "Calm Hand Grip (5 finger)", b: "W" }, { n: "Figure Four Hold", b: "W" },
      { n: "Gable Grip", b: "W" }, { n: "S-Grip", b: "W" }, { n: "4 Finger Grip", b: "B" }
    ]},
    { n: "Sweeps", c: [
      { n: "Elevator Sweep", b: "B" }, { n: "Flower Sweep", b: "B" },
      { n: "Foot Lift Sweep", b: "B" }, { n: "Hip Bump Sweep", b: "W" },
      { n: "Kimura Sweep", b: "B" }, { n: "Knee Grip Sweep", b: "B" },
      { n: "Old School Sweep", b: "P" }, { n: "Pendulum Sweep", b: "B" },
      { n: "Reverse Sweep", b: "P" }, { n: "Scissor Sweep", b: "W" },
      { n: "Shin Sweep", b: "B" }, { n: "Sit-up Guard Sweep", b: "B" },
      { n: "Spider Guard Sweep", b: "P" }
    ]},
    { n: "Guard Passes", c: [
      { n: "Arm Behind Back Pass", b: "P" }, { n: "Cart Wheel Guard Pass", b: "P" },
      { n: "Knee Slide Guard Pass", b: "W" }, { n: "Margarida Guard Pass", b: "P" },
      { n: "No-Hand Pass", b: "Br" }, { n: "Stack Pass", b: "B" },
      { n: "Walid Ismail Butterfly Guard Pass", b: "P" }
    ]},
    { n: "Escapes", c: [
      { n: "Bridge and Roll / Upa", b: "W" }, { n: "Cartwheel", b: "P" },
      { n: "Climb the Ladder", b: "B" }, { n: "Hook and Roll (from Side Mount)", b: "W" },
      { n: "Jail Break", b: "B" }, { n: "Monkey Roll", b: "P" },
      { n: "Sprawl", b: "W" }, { n: "Wheelbarrow Escape", b: "P" },
      { n: "Wrestler's Cradle", b: "B" }, { n: "Wrestler's Sit Out (from Turtle)", b: "W" }
    ]},
    { n: "Submissions", c: [
      { n: "Chokes", c: [
        { n: "Air Chokes", b: "W" }, { n: "Blood Chokes / Sleeper Hold", b: "W" },
        { n: "Gi Only Chokes", b: "B" }, { n: "No Gi Only Chokes", b: "B" },
        { n: "Anaconda Choke", b: "P" }, { n: "Arm Triangle Choke", b: "B" },
        { n: "Baseball / Watts Choke", b: "P" }, { n: "Brabo / D'arce Choke", b: "P" },
        { n: "Cervical Choke", b: "Br" }, { n: "Cross Choke", b: "W" },
        { n: "Clock Choke / Okuri Eri Jime", b: "B", c: [
          { n: "Reverse Clock Choke", b: "P" }, { n: "Standard Clock Choke", b: "B" }
        ]},
        { n: "Ezequiel", b: "B" }, { n: "Gator Roll Choke", b: "P" },
        { n: "Gable Grip Choke", b: "B" }, { n: "Gift Wrap Choke", b: "P" },
        { n: "Gearlock", b: "Br" }, { n: "Gogoplata", b: "Br" },
        { n: "Guillotine Choke", b: "W" }, { n: "Kervat / Monty Python", b: "Br" },
        { n: "Locoplata", b: "Br" }, { n: "Loop Choke", b: "P" },
        { n: "Ninja Gi Choke", b: "P" }, { n: "North-South Choke", b: "P" },
        { n: "Peruvian Necktie", b: "P" }, { n: "Rape Choke", b: "W" },
        { n: "Rear Naked Choke / Mata Leon", b: "W" },
        { n: "Shaolin Gi Choke", b: "P" }, { n: "Sneaky Lapel Choke", b: "P" },
        { n: "Triangle Choke", b: "W" }, { n: "Von Flue Choke", b: "P" }
      ]},
      { n: "Locks", c: [
        { n: "Elbow Lock", b: "W", c: [
          { n: "Keylock / Bent Armlock", b: "W" },
          { n: "Kimura / Gyaku Ude-garami", b: "W" },
          { n: "Americana Lock", b: "W" }
        ]},
        { n: "Armlocks", b: "W", c: [
          { n: "Omoplata / Sankaku-garami", b: "B" }, { n: "Hammerlock", b: "B" },
          { n: "Cross Armlock / Juji-gatame", b: "W", c: [
            { n: "Elvis Armbar", b: "Br" }, { n: "Flying Armbar", b: "P" },
            { n: "Migliarese Armbar", b: "Br" }
          ]},
          { n: "Shoulder Lock", b: "B" }
        ]},
        { n: "Joint Locks", b: "W", c: [
          { n: "Chicken Wing", b: "B" }, { n: "Armbar", b: "W" }
        ]},
        { n: "Leglocks", c: [
          { n: "Ankle Lock", b: "B" },
          { n: "Heel Hook", b: "Br" },
          { n: "Kneebar", b: "Br" },
          { n: "Toe Hold", b: "Br" }
        ]},
        { n: "Head Locks", b: "W" },
        { n: "Small Joint Manipulation", b: "Bk" },
        { n: "Wrist Locks", b: "P" }
      ]},
      { n: "Spinal Locks / Cranks", c: [
        { n: "Neck Cranks", c: [
          { n: "Twister", b: "Br" }, { n: "Can Opener", b: "B" },
          { n: "Crucifix", b: "P" }, { n: "Cattle Catch", b: "Br" },
          { n: "Bas Rutten Neck Crank", b: "Br" },
          { n: "Paper Cutter / Gut Wrench", b: "P" }
        ]},
        { n: "Spine Crank / Spine Lock", b: "Br", c: [
          { n: "Boston Crab", b: "Br" }
        ]}
      ]},
      { n: "Compression Locks", c: [
        { n: "Achilles Lock", b: "B" },
        { n: "Biceps Slicer", b: "Br" },
        { n: "Leg Slicer", b: "Br" }
      ]}
    ]},
    { n: "Uncategorized", c: [
      { n: "Arm Trap Triangle", b: "P" }, { n: "Banana Split", b: "Br" },
      { n: "Biceps Control", b: "B" }, { n: "Body Lock / Body Triangle", b: "B" },
      { n: "Calf Crank", b: "Br" }, { n: "Cowboy Walk (from Mount)", b: "B" },
      { n: "Cross Side Position", b: "W" }, { n: "Friendship Position", b: "P" },
      { n: "Ham Sandwich Submission", b: "P" }, { n: "Knee On Belly", b: "W" },
      { n: "Nelson Hold", b: "B" }, { n: "Scissor Me Timbers", b: "P" },
      { n: "Sit-up Guard", b: "B" }, { n: "Turtle Attacks", b: "B" },
      { n: "Turtle Escapes", b: "W" }, { n: "Prison Guard", b: "P" },
      { n: "Paintbrush Arm Lock", b: "P" },
      { n: "Collar Chokes", b: "W" }
    ]},
    { n: "Diseases & Injuries", c: [
      { n: "Ring Worm", b: "W" }, { n: "Cauliflower Ears", b: "B" }
    ]},
    { n: "Conditioning", c: [
      { n: "Push-Ups", b: "W" }, { n: "Sit-Ups", b: "W" },
      { n: "Jump Squats", b: "W" }, { n: "Burpees", b: "W" }
    ]}
  ]
};

const NODE_H = 24;
const V_GAP = 2;
const NODE_W = 160;
const ROOT_W = 120;

function countLeaves(node) {
  if (!node.c || node.c.length === 0) return 1;
  return node.c.reduce((s, ch) => s + countLeaves(ch), 0);
}

function filterTree(node, q, beltFilter) {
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

function layoutNode(node, x, yStart, depth) {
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

function flat(n) {
  const out = [n];
  if (n.lc) n.lc.forEach(c => out.push(...flat(c)));
  return out;
}

function lines(n) {
  const ls = [];
  if (n.lc) {
    for (const c of n.lc) {
      ls.push({ x1: n.x + n.w, y1: n.y, x2: c.x, y2: c.y });
      ls.push(...lines(c));
    }
  }
  return ls;
}

function maxD(node) {
  if (!node.c || node.c.length === 0) return 0;
  return 1 + Math.max(...node.c.map(maxD));
}

export default function App() {
  const [page, setPage] = useState("tree");
  const [lang, setLang] = useState("en");
  const [search, setSearch] = useState("");
  const [beltFilter, setBeltFilter] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const t = i18n[lang];

  if (page === "belts") return <BeltRequirements lang={lang} onBack={() => setPage("tree")} onLangChange={setLang} />;

  const filtered = filterTree(tree, search, beltFilter) || { ...tree, c: [] };
  const root = layoutNode(filtered, 15, 15, 0);
  const allN = flat(root);
  const allL = lines(root);
  const depth = maxD(filtered);
  const totalW = 15 + ROOT_W + 35 + depth * (NODE_W + 35) + 30;
  const totalH = root.blockH + 40;

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: "#fff" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #e5e7eb", position: "sticky", top: 0, background: "#fff", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
          <h1 style={{ fontSize: 17, fontWeight: 800, margin: 0, whiteSpace: "nowrap" }}>{t.title}</h1>
          <button onClick={() => setPage("belts")} style={{
            padding: "5px 14px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer",
            border: "1px solid #d1d5db", background: "#fff", color: "#374151", whiteSpace: "nowrap",
          }}>{t.beltRequirementsBtn}</button>
          <input
            type="text" placeholder={t.searchPlaceholder}
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 180, maxWidth: 320, padding: "6px 12px", borderRadius: 7, border: "1px solid #d1d5db", fontSize: 13, outline: "none" }}
          />
          <div style={{ display: "flex", gap: 2 }}>
            {["en", "de"].map(l => (
              <button key={l} onClick={() => setLang(l)} style={{
                padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer",
                border: lang === l ? "2px solid #374151" : "1px solid #d1d5db",
                background: lang === l ? "#f3f4f6" : "#fff", color: "#374151", textTransform: "uppercase",
              }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: "#6b7280", marginRight: 4 }}>{t.filterByBelt}</span>
          <button onClick={() => setBeltFilter(null)} style={{
            padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600, cursor: "pointer",
            border: !beltFilter ? "2px solid #374151" : "1px solid #d1d5db",
            background: !beltFilter ? "#f3f4f6" : "#fff", color: "#374151"
          }}>{t.all}</button>
          {Object.entries(BELTS).map(([k, v]) => (
            <button key={k} onClick={() => setBeltFilter(beltFilter === k ? null : k)} style={{
              padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600, cursor: "pointer",
              border: beltFilter === k ? `2px solid ${v.border}` : `1px solid ${v.border}60`,
              background: beltFilter === k ? v.color : v.color + "20",
              color: beltFilter === k ? v.text : v.border
            }}>{t.belts[k]}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
          {Object.entries(BELTS).map(([k, v]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: v.color, border: `1px solid ${v.border}` }} />
              <span style={{ fontSize: 10, color: "#6b7280" }}>{t.belts[k]}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ overflow: "auto", maxHeight: "calc(100vh - 110px)" }}>
        <svg width={Math.max(totalW, 700)} height={Math.max(totalH, 300)} style={{ display: "block" }}>
          {allL.map((l, i) => {
            const mx = l.x1 + (l.x2 - l.x1) * 0.5;
            return <path key={i} d={`M${l.x1},${l.y1} C${mx},${l.y1} ${mx},${l.y2} ${l.x2},${l.y2}`}
              fill="none" stroke="#d1d5db" strokeWidth={1} />;
          })}
          {allN.map((nd, i) => {
            const isRoot = nd.depth === 0;
            const isLeaf = !nd.lc || nd.lc.length === 0;
            const belt = nd.b ? BELTS[nd.b] : null;
            const bg = isRoot ? "#1e293b" : belt ? belt.color + "18" : "#f8fafc";
            const stroke = isRoot ? "#1e293b" : belt ? belt.color + "60" : "#e5e7eb";
            const txtCol = isRoot ? "#fff" : "#1f2937";
            const fs = nd.n.length > 26 ? 7.5 : nd.n.length > 20 ? 8.5 : nd.n.length > 14 ? 9.5 : 10.5;
            const label = nd.n.length > 30 ? nd.n.slice(0, 28) + "\u2026" : nd.n;
            const matched = search && nd._matched;
            return (
              <g key={i}
                onMouseEnter={e => { if (nd.n.length > 22 || nd.b) setTooltip({ text: nd.n + (belt ? ` \u2014 ${t.belts[nd.b]} ${t.belt}` : ""), x: e.clientX, y: e.clientY }); }}
                onMouseLeave={() => setTooltip(null)}
                style={{ cursor: "default" }}
              >
                <rect x={nd.x} y={nd.y - 11} width={nd.w} height={22} rx={isRoot ? 8 : 5}
                  fill={matched ? (belt ? belt.color + "30" : "#fef3c7") : bg}
                  stroke={matched ? (belt ? belt.color : "#f59e0b") : stroke}
                  strokeWidth={matched ? 2 : 1} />
                {belt && !isRoot && (
                  <rect x={nd.x} y={nd.y - 11} width={5} height={22}
                    fill={belt.color}
                    style={{ clipPath: "inset(0 0 0 0 round 5px 0 0 5px)" }} />
                )}
                <text x={nd.x + (isRoot ? nd.w / 2 : 10)} y={nd.y + 3.5}
                  textAnchor={isRoot ? "middle" : "start"}
                  fontSize={isRoot ? 12 : fs} fontWeight={isRoot ? 800 : isLeaf ? 400 : 600}
                  fill={txtCol}
                >{label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {tooltip && (
        <div style={{
          position: "fixed", left: tooltip.x + 14, top: tooltip.y - 32,
          background: "#1f2937", color: "#fff", padding: "5px 12px", borderRadius: 7,
          fontSize: 12, pointerEvents: "none", zIndex: 100, whiteSpace: "nowrap", maxWidth: 350
        }}>{tooltip.text}</div>
      )}
    </div>
  );
}
