// Reads dbtojs's transitions.js, trims it, writes grapplemap.json + a draft mapping.
// Usage: node scripts/gen-grapplemap-data.mjs <path-to-transitions.js>
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { trimData, draftMapping } from "./transform.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");

const transitionsJsPath = process.argv[2];
if (!transitionsJsPath) {
  console.error("usage: node gen-grapplemap-data.mjs <transitions.js>");
  process.exit(1);
}

// dbtojs output assigns globals `nodes`, `transitions`, `tags` and uses v3(x,y,z).
const src = fs.readFileSync(transitionsJsPath, "utf8");
const sandbox = { v3: (x, y, z) => [x, y, z] };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

const data = trimData(sandbox.nodes, sandbox.transitions);

// Collect every leaf technique name from the app's tree.
const treeModule = await import(path.join(repoRoot, "src/data/techniques.js"));
const tree = treeModule.default;
const names = [];
(function walk(node) {
  if (!node.c || node.c.length === 0) { if (node.n) names.push(node.n); }
  else node.c.forEach(walk);
})(tree);

const draft = draftMapping(names, data);

fs.mkdirSync(path.join(repoRoot, "src/data"), { recursive: true });
fs.writeFileSync(
  path.join(repoRoot, "src/data/grapplemap.json"),
  JSON.stringify(data)
);

const draftBody =
  "// AUTO-GENERATED DRAFT. Copy entries into grapplemapMapping.js and curate.\n" +
  "export default " + JSON.stringify(draft, null, 2) + ";\n";
fs.writeFileSync(path.join(repoRoot, "src/data/grapplemapMapping.draft.js"), draftBody);

const matched = Object.values(draft).filter((a) => a.length > 0).length;
console.log(`Wrote grapplemap.json (${data.transitions.length} transitions).`);
console.log(`Draft mapping: ${matched}/${names.length} techniques auto-matched.`);
