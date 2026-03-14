import i18n from "./i18n.js";

const BELT_COLORS = {
  W: { color: "#e5e7eb", text: "#374151", border: "#9ca3af" },
  B: { color: "#3b82f6", text: "#fff", border: "#2563eb" },
  P: { color: "#8b5cf6", text: "#fff", border: "#7c3aed" },
  Br: { color: "#92400e", text: "#fff", border: "#78350f" },
  Bk: { color: "#1f2937", text: "#fff", border: "#111827" },
};

export default function BeltRequirements({ lang, onBack, onLangChange }) {
  const t = i18n[lang];

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #e5e7eb", position: "sticky", top: 0, background: "#fff", zIndex: 10, display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} style={{
          padding: "5px 14px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer",
          border: "1px solid #d1d5db", background: "#fff", color: "#374151",
        }}>{t.backToTree}</button>
        <h1 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>{t.beltRequirementsTitle}</h1>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
          {["en", "de"].map(l => (
            <button key={l} onClick={() => onLangChange(l)} style={{
              padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer",
              border: lang === l ? "2px solid #374151" : "1px solid #d1d5db",
              background: lang === l ? "#f3f4f6" : "#fff", color: "#374151", textTransform: "uppercase",
            }}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ padding: "20px 16px", maxWidth: 800, margin: "0 auto" }}>
        {t.beltReqs.map((belt) => {
          const c = BELT_COLORS[belt.key];
          return (
            <div key={belt.key} style={{
              marginBottom: 24, borderRadius: 10,
              border: `1px solid ${c.border}40`,
              overflow: "hidden",
            }}>
              <div style={{
                background: c.color, color: c.text,
                padding: "12px 16px", fontWeight: 700, fontSize: 15,
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8,
              }}>
                <span>{belt.name}</span>
                <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.85 }}>
                  {t.minAge}: {belt.age} &middot; {t.timeAtBelt}: {belt.timeAtBelt}
                </span>
              </div>
              <div style={{ padding: "12px 16px" }}>
                <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>
                  <strong>{t.stripes}:</strong> {belt.stripes}
                </div>
                <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 10 }}>
                  <strong>{t.focus}:</strong> {belt.focus}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                  {t.whatItTakes}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {belt.requirements.map((req, i) => (
                    <li key={i} style={{ fontSize: 12.5, color: "#374151", lineHeight: 1.6, marginBottom: 2 }}>{req}</li>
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
