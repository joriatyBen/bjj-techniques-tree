import { useEffect, useRef, useState } from "react";
import { TEXT_MUTED, BORDER, SURFACE2, TEXT } from "./theme.js";
import mapping from "./data/grapplemapMapping.js";
import { getPool, pickRandom, pickReload } from "./grapplemap/selection.js";

// Lazy, cached load of the (large) animation data.
let dataPromise = null;
function loadData() {
  if (!dataPromise) dataPromise = import("./data/grapplemap.json").then((m) => m.default);
  return dataPromise;
}

export default function TechniqueViewer({ techniqueName }) {
  const pool = getPool(techniqueName, mapping);
  const canvasRef = useRef(null);
  const playerRef = useRef(null);
  const [currentId, setCurrentId] = useState(() => pickRandom(pool));
  const [status, setStatus] = useState("loading"); // loading | ready | error | empty

  // Reset selection when the technique changes.
  useEffect(() => {
    setCurrentId(pickRandom(getPool(techniqueName, mapping)));
  }, [techniqueName]);

  useEffect(() => {
    if (currentId == null) { setStatus("empty"); return; }
    let cancelled = false;
    setStatus("loading");
    loadData()
      .then((data) => {
        if (cancelled) return;
        const transition = data.transitions.find((t) => t.id === currentId);
        if (!transition) { setStatus("error"); return; }
        if (playerRef.current) {
          playerRef.current.play(transition);
          setStatus("ready");
          return;
        }
        // Babylon is imported lazily so it stays out of the initial bundle.
        return import("./grapplemap/player.js")
          .then(({ createPlayer }) => createPlayer(canvasRef.current))
          .then((player) => {
            if (cancelled) { player.dispose(); return; }
            playerRef.current = player;
            player.play(transition);
            setStatus("ready");
          });
      })
      .catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; };
  }, [currentId]);

  // Dispose the Babylon engine on unmount.
  useEffect(() => () => {
    if (playerRef.current) { playerRef.current.dispose(); playerRef.current = null; }
  }, []);

  if (pool.length === 0)
    return (
      <div style={{ fontSize: 13, color: TEXT_MUTED, padding: "10px 0 14px" }}>
        No animation available yet.
      </div>
    );

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ position: "relative", width: "100%", height: 280, borderRadius: 10, overflow: "hidden", border: `1px solid ${BORDER}`, background: "#fff" }}>
        <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", outline: "none" }} />
        {status === "loading" && <Overlay text="Loading animation…" />}
        {status === "error" && <Overlay text="Could not load animation." />}
        <button
          onClick={() => setCurrentId((id) => pickReload(pool, id))}
          title="Show another technique variation"
          style={{ position: "absolute", top: 8, right: 8, width: 32, height: 32, borderRadius: 8, cursor: "pointer", border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 15, display: pool.length > 1 ? "flex" : "none", alignItems: "center", justifyContent: "center" }}
        >↻</button>
      </div>
    </div>
  );
}

function Overlay({ text }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: TEXT_MUTED, fontSize: 13, pointerEvents: "none" }}>
      {text}
    </div>
  );
}
