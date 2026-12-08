import i18n from "./i18n.js";
import { BELTS, BG, SURFACE, BORDER, TEXT, TEXT_MUTED, MAT, RED, GI_TEXTURE, DOT_RING, HEADER_BG, MAT_TEXT, FF, FF_DISPLAY } from "./theme.js";

export default function BeltRequirements({ lang, onBack, onLangChange }) {
  const t = i18n[lang];

  return (
    <div style={{ fontFamily: FF, background: BG, backgroundImage: GI_TEXTURE, minHeight: "100vh", color: TEXT }}>

      {/* ── HEADER ── */}
      <div style={{
        padding: "10px 16px",
        borderBottom: `3px solid ${RED}`,
        position: "sticky", top: 0, background: HEADER_BG, zIndex: 10,
        display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      }}>
        <button onClick={onBack} style={{
          padding: "6px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600,
          cursor: "pointer", border: `1px solid ${BORDER}`,
          background: SURFACE, color: TEXT, fontFamily: FF,
          display: "flex", alignItems: "center", gap: 6,
          whiteSpace: "nowrap",
        }}>
          <span style={{ fontSize: 14, lineHeight: 1 }}>&#8592;</span>
          {t.backToMap}
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 14, height: 24, background: MAT, borderRadius: 2, flexShrink: 0, boxShadow: `inset 0 0 0 2px ${MAT}, inset 0 0 0 4px ${RED}` }} />
          <h1 style={{
            fontFamily: FF_DISPLAY, fontSize: 20, fontWeight: 800,
            letterSpacing: "0.05em", textTransform: "uppercase",
            margin: 0, lineHeight: 1, color: TEXT,
          }}>{t.beltRequirementsTitle}</h1>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
          {["en", "de"].map(l => (
            <button key={l} onClick={() => onLangChange(l)} style={{
              padding: "5px 9px", borderRadius: 6, fontSize: 10, fontWeight: 700,
              cursor: "pointer", fontFamily: FF, textTransform: "uppercase",
              border: lang === l ? `1px solid ${MAT}` : `1px solid ${BORDER}`,
              background: lang === l ? MAT : "transparent",
              color: lang === l ? MAT_TEXT : TEXT_MUTED,
              letterSpacing: "0.06em",
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ padding: "24px 16px", maxWidth: 820, margin: "0 auto" }}>
        {t.beltReqs.map((belt) => {
          const c = BELTS[belt.key];
          return (
            <div key={belt.key} style={{
              marginBottom: 16,
              borderRadius: 12,
              border: `1px solid ${c.border}35`,
              overflow: "hidden",
              background: SURFACE,
            }}>
              {/* Belt header */}
              <div style={{
                background: c.color,
                boxShadow: `inset 0 -1px 0 ${c.border}`,
                padding: "13px 20px",
                display: "flex", justifyContent: "space-between",
                alignItems: "center", flexWrap: "wrap", gap: 8,
              }}>
                <span style={{
                  fontFamily: FF_DISPLAY,
                  fontSize: 24, fontWeight: 800,
                  color: c.text, letterSpacing: "0.05em",
                  textTransform: "uppercase", lineHeight: 1,
                }}>{belt.name}</span>

                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, color: c.text, fontWeight: 500 }}>
                    <span style={{ opacity: 0.65 }}>{t.minAge}:&nbsp;</span>{belt.age}
                  </span>
                  <span style={{ fontSize: 11, color: c.text, fontWeight: 500 }}>
                    <span style={{ opacity: 0.65 }}>{t.timeAtBelt}:&nbsp;</span>{belt.timeAtBelt}
                  </span>
                </div>
              </div>

              {/* Belt body */}
              <div style={{ padding: "16px 20px" }}>
                {/* Focus */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{
                    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
                    color: TEXT_MUTED, marginBottom: 4, fontWeight: 700,
                  }}>{t.focus}</div>
                  <div style={{ fontSize: 13, color: TEXT, lineHeight: 1.55 }}>{belt.focus}</div>
                </div>

                {/* Stripes */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{
                    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
                    color: TEXT_MUTED, marginBottom: 4, fontWeight: 700,
                  }}>{t.stripes}</div>
                  <div style={{ fontSize: 12.5, color: TEXT }}>{belt.stripes}</div>
                </div>

                {/* Requirements */}
                <div style={{
                  fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em",
                  color: TEXT_MUTED, marginBottom: 10, fontWeight: 700,
                }}>{t.whatItTakes}</div>
                <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                  {belt.requirements.map((req, i) => (
                    <li key={i} style={{
                      fontSize: 13, color: TEXT, lineHeight: 1.6,
                      marginBottom: 7, paddingLeft: 18, position: "relative",
                    }}>
                      <span style={{
                        position: "absolute", left: 0, top: "0.52em",
                        width: 6, height: 6, borderRadius: "50%",
                        background: c.color, boxShadow: DOT_RING, display: "block", flexShrink: 0,
                      }} />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
