import i18n from "./i18n.js";
import { filterArea } from "./techniqueMap.js";
import { BELTS, SURFACE, BORDER, TEXT, TEXT_MUTED, MAT, RED, DOT_RING, FF, FF_DISPLAY } from "./theme.js";

export function TechniqueChip({ technique, onClick }) {
  return (
    <button className="technique-chip" onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", gap: 7, minHeight: 40,
      padding: "8px 13px", borderRadius: 8, border: `1px solid ${BORDER}`,
      background: SURFACE, color: TEXT, fontSize: 14, fontFamily: FF,
      cursor: "pointer", textAlign: "left",
    }}>
      <span style={{
        width: 10, height: 10, borderRadius: "50%", flexShrink: 0,
        background: BELTS[technique.b].color, boxShadow: DOT_RING,
      }} />
      {technique.n}
    </button>
  );
}

export function ChipList({ techniques, onOpen }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {techniques.map((tech) => <TechniqueChip key={tech.n} technique={tech} onClick={() => onOpen(tech)} />)}
    </div>
  );
}

export const groupHeadingStyle = {
  display: "inline-block", fontFamily: FF_DISPLAY, fontWeight: 800, fontSize: 16,
  letterSpacing: "0.06em", textTransform: "uppercase", color: MAT,
  margin: "24px 0 9px", paddingBottom: 4, borderBottom: `2px solid ${RED}`,
};

export default function AreaPage({ area, lang, belt, onOpenTechnique, onHome }) {
  const t = i18n[lang];
  const { name, intro } = t.areas[area.id];
  const groups = filterArea(area, name, "", belt);

  return (
    <div>
      <nav style={{ fontSize: 13, color: TEXT_MUTED, marginBottom: 6 }}>
        <a href="#" onClick={(e) => { e.preventDefault(); onHome(); }}
          style={{ color: TEXT_MUTED, textDecoration: "none" }}>BJJ</a>
        {" › "}<strong style={{ color: RED, fontWeight: 600 }}>{name}</strong>
      </nav>
      <h2 style={{
        fontFamily: FF_DISPLAY, fontWeight: 800, fontSize: 30, letterSpacing: "0.04em",
        textTransform: "uppercase", color: MAT, margin: "0 0 4px",
      }}>{name}</h2>
      <p style={{ color: TEXT_MUTED, margin: "0 0 20px", fontSize: 15 }}>{intro}</p>

      {groups.length === 0 && <p style={{ color: TEXT_MUTED }}>{t.noMatches}</p>}
      {groups.map((g) => (
        <section key={g.name ?? "all"}>
          {g.name && <h3 style={groupHeadingStyle}>{g.name}</h3>}
          <ChipList techniques={g.techniques} onOpen={onOpenTechnique} />
        </section>
      ))}
    </div>
  );
}
