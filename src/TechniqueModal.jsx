import { useEffect, useRef } from "react";
import TechniqueViewer from "./TechniqueViewer.jsx";
import i18n from "./i18n.js";
import descriptions from "./data/descriptions.js";
import { BELTS, SURFACE, BORDER, TEXT, TEXT_MUTED, MAT, DOT_RING, FF, FF_DISPLAY } from "./theme.js";

export default function TechniqueModal({ technique, lang, onClose }) {
  const t = i18n[lang];
  const belt = BELTS[technique.b];
  const text = (descriptions[lang] || descriptions.en)[technique.n];
  const closeRef = useRef(null);

  // Move focus into the dialog, and give it back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current.focus();
    return () => opener?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 200, background: "rgba(20,30,24,.55)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
    }}>
      <div role="dialog" aria-modal="true" aria-label={technique.n} onClick={(e) => e.stopPropagation()} style={{
        background: SURFACE, borderTop: `6px solid ${MAT}`, borderRadius: 10,
        padding: "20px 24px", maxWidth: 520, width: "100%",
        maxHeight: "calc(100vh - 32px)", overflowY: "auto",
        boxShadow: "0 10px 40px rgba(0,0,0,.25)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <span style={{
            padding: "2px 10px", borderRadius: 12, fontSize: 11, fontWeight: 700,
            background: belt.color, color: belt.text, boxShadow: DOT_RING, flexShrink: 0,
          }}>{t.belts[technique.b]}</span>
          <span style={{
            fontFamily: FF_DISPLAY, fontSize: 20, fontWeight: 800, letterSpacing: "0.04em",
            textTransform: "uppercase", lineHeight: 1.2, color: TEXT,
          }}>{technique.n}</span>
        </div>

        <TechniqueViewer techniqueName={technique.n} />

        <p style={{ fontSize: 14, lineHeight: 1.65, color: TEXT_MUTED, margin: 0 }}>{text || t.noDescription}</p>

        <button ref={closeRef} onClick={onClose} style={{
          marginTop: 16, padding: "9px 20px", borderRadius: 8, fontSize: 13, fontWeight: 600,
          cursor: "pointer", border: `1px solid ${BORDER}`, background: SURFACE,
          color: TEXT, fontFamily: FF, width: "100%",
        }}>{t.close}</button>
      </div>
    </div>
  );
}
