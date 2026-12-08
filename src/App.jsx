import { useEffect, useState } from "react";
import BeltRequirements from "./BeltRequirements.jsx";
import Overview from "./Overview.jsx";
import AreaPage, { ChipList, groupHeadingStyle } from "./AreaPage.jsx";
import TechniqueModal from "./TechniqueModal.jsx";
import i18n from "./i18n.js";
import tree from "./data/techniques.js";
import { filterArea, findTechnique, parseHash, slugify } from "./techniqueMap.js";
import { BELTS, BG, SURFACE, BORDER, TEXT, TEXT_MUTED, MAT, RED, GI_TEXTURE, HEADER_BG, MAT_TEXT, FF, FF_DISPLAY } from "./theme.js";

const findArea = (id) => tree.c.find((a) => a.id === id);

const buttonStyle = {
  padding: "7px 13px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
  border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontFamily: FF, whiteSpace: "nowrap",
};

function SearchResults({ lang, query, belt, onOpenTechnique }) {
  const t = i18n[lang];
  const hits = tree.c
    .map((area) => ({ area, techniques: filterArea(area, t.areas[area.id].name, query, belt).flatMap((g) => g.techniques) }))
    .filter((r) => r.techniques.length > 0);
  if (hits.length === 0) return <p style={{ color: TEXT_MUTED }}>{t.noMatches}</p>;
  return hits.map(({ area, techniques }) => (
    <section key={area.id}>
      <h2 style={{ ...groupHeadingStyle, fontSize: 20 }}>{t.areas[area.id].name}</h2>
      <ChipList techniques={techniques} onOpen={(tech) => onOpenTechnique(area.id, tech)} />
    </section>
  ));
}

function BeltFilter({ lang, belt, onChange }) {
  const t = i18n[lang];
  const chip = (active, color, activeText, inactiveText, inactiveBorder = color + "55") => ({
    padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: "pointer",
    fontFamily: FF, whiteSpace: "nowrap", minHeight: 28,
    border: `1px solid ${active ? color : inactiveBorder}`,
    background: active ? color : SURFACE,
    color: active ? activeText : inactiveText,
  });
  return (
    <div style={{ padding: "7px 16px", display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
      <span style={{ fontSize: 12, color: TEXT_MUTED, fontWeight: 600, marginRight: 2 }}>{t.filterByBelt}</span>
      <button onClick={() => onChange(null)} style={chip(!belt, MAT, MAT_TEXT, TEXT_MUTED)}>{t.all}</button>
      {Object.entries(BELTS).map(([k, v]) => (
        <button key={k} onClick={() => onChange(belt === k ? null : k)}
          style={k === "W" ? chip(belt === k, v.color, v.text, TEXT_MUTED, v.border) : chip(belt === k, v.color, v.text, v.color)}>{t.belts[k]}</button>
      ))}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState("en");
  const [query, setQuery] = useState("");
  const [belt, setBelt] = useState(null);
  const [hash, setHash] = useState(() => window.location.hash);
  const t = i18n[lang];

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (target) => {
    window.location.hash = target;
    setHash(window.location.hash);
  };
  const route = parseHash(hash);
  const area = route.view === "area" ? findArea(route.area) : null;
  const technique = area ? findTechnique(area, route.tech) : null;

  // The history entry itself records whether the app pushed it, so Close can use
  // history.back() only when that stays on the site (not for deep links, and not
  // after browser Back/Forward landed on an entry the app didn't push).
  const openTechnique = (areaId, tech) => {
    window.history.pushState({ inApp: true }, "", `#${areaId}/${slugify(tech.n)}`);
    setHash(window.location.hash);
  };
  const closeTechnique = () => {
    if (window.history.state?.inApp) {
      window.history.back();
    } else {
      window.history.replaceState(null, "", `#${route.area}`);
      setHash(window.location.hash);
    }
  };
  const goHome = () => { setQuery(""); navigate(""); };

  if (route.view === "belts") return <BeltRequirements lang={lang} onBack={() => navigate("")} onLangChange={setLang} />;

  let body;
  if (query.trim()) body = <SearchResults lang={lang} query={query} belt={belt} onOpenTechnique={openTechnique} />;
  else if (area) body = <AreaPage area={area} lang={lang} belt={belt} onHome={goHome} onOpenTechnique={(tech) => openTechnique(area.id, tech)} />;
  else body = <Overview lang={lang} belt={belt} onOpenArea={navigate} />;

  return (
    <div style={{ fontFamily: FF, background: BG, backgroundImage: GI_TEXTURE, minHeight: "100vh", color: TEXT }}>
      <header style={{ position: "sticky", top: 0, zIndex: 10, background: HEADER_BG, borderBottom: `3px solid ${RED}` }}>
        <div style={{
          padding: "10px 16px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
          borderBottom: `1px solid ${BORDER}`,
        }}>
          <h1 style={{ margin: 0, marginRight: "auto" }}>
          <button onClick={goHome} style={{
            display: "flex", alignItems: "center", gap: 9,
            background: "none", border: 0, padding: 0, cursor: "pointer",
          }}>
            <span style={{
              width: 14, height: 26, background: MAT, borderRadius: 2, flexShrink: 0,
              boxShadow: `inset 0 0 0 2px ${MAT}, inset 0 0 0 4px ${RED}`,
            }} />
            <span style={{
              fontFamily: FF_DISPLAY, fontSize: 22, fontWeight: 800, letterSpacing: "0.04em",
              textTransform: "uppercase", lineHeight: 1, color: TEXT,
            }}>{t.title}</span>
          </button>
          </h1>

          <input
            type="search" placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder}
            value={query} onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: "1 1 160px", maxWidth: 280, padding: "7px 12px", borderRadius: 8,
              border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT,
              fontSize: 13, fontFamily: FF,
            }}
          />

          <button onClick={() => navigate("belts")} style={buttonStyle}>{t.beltRequirementsBtn}</button>

          <div style={{ display: "flex", gap: 2 }}>
            {["en", "de"].map((l) => (
              <button key={l} onClick={() => setLang(l)} style={{
                padding: "5px 9px", borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: "pointer",
                fontFamily: FF, textTransform: "uppercase", letterSpacing: "0.06em",
                border: `1px solid ${lang === l ? MAT : BORDER}`,
                background: lang === l ? MAT : "transparent",
                color: lang === l ? MAT_TEXT : TEXT_MUTED,
              }}>{l}</button>
            ))}
          </div>
        </div>
        <BeltFilter lang={lang} belt={belt} onChange={setBelt} />
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 16px 60px" }}>{body}</main>

      {technique && <TechniqueModal technique={technique} lang={lang} onClose={closeTechnique} />}
    </div>
  );
}
