import i18n from "./i18n.js";
import tree from "./data/techniques.js";
import { filterArea, beltCounts } from "./techniqueMap.js";
import { BELTS, MAT, RED, MAT_TEXTURE, MAT_TEXT, MAT_TEXT_MUTED, DOT_RING, FF, FF_DISPLAY } from "./theme.js";

const MAT_BORDER = `inset 0 0 0 6px ${MAT}, inset 0 0 0 9px ${RED}`;
const EMPTY_CARD_OPACITY = 0.35;

function BeltBar({ techniques, lang }) {
  const counts = beltCounts(techniques);
  return (
    <span style={{ display: "flex", gap: 3, marginTop: 10 }}>
      {Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => (
        <b key={k} title={`${i18n[lang].belts[k]}: ${n}`} style={{
          flex: n, height: 6, borderRadius: 3, background: BELTS[k].color, boxShadow: DOT_RING,
        }} />
      ))}
    </span>
  );
}

export default function Overview({ lang, belt, onOpenArea }) {
  const t = i18n[lang];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
      {tree.c.map((area) => {
        const { name, intro } = t.areas[area.id];
        const techniques = filterArea(area, name, "", belt).flatMap((g) => g.techniques);
        return (
          <button key={area.id} onClick={() => onOpenArea(area.id)} style={{
            background: MAT, backgroundImage: MAT_TEXTURE, boxShadow: MAT_BORDER,
            border: 0, borderRadius: 4, padding: 22, cursor: "pointer", textAlign: "left",
            color: MAT_TEXT, fontFamily: FF, opacity: techniques.length ? 1 : EMPTY_CARD_OPACITY,
          }}>
            <span style={{
              display: "block", fontFamily: FF_DISPLAY, fontWeight: 800, fontSize: 26,
              letterSpacing: "0.04em", textTransform: "uppercase", margin: "0 0 6px",
            }}>{name}</span>
            <span style={{ display: "block", margin: "0 0 14px", color: MAT_TEXT_MUTED, fontSize: 14, lineHeight: 1.45 }}>{intro}</span>
            <span style={{ fontSize: 12, color: MAT_TEXT_MUTED }}>{techniques.length} {t.techniquesCount}</span>
            <BeltBar techniques={techniques} lang={lang} />
          </button>
        );
      })}
    </div>
  );
}
