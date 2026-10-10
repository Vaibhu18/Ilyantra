
import ICON_DATA from "./iconNames.json" with { type: "json" };

const PACK_ALIASES = { lucide: "lu", feather: "fi", fontawesome: "fa", material: "md", heroicons: "hi", ionicons: "io5", bootstrap: "bs" };

const SYNONYMS = { Home: "House", Edit: "SquarePen", Edit2: "Pen", Edit3: "PenLine", MoreHorizontal: "Ellipsis", MoreVertical: "EllipsisVertical", Loader2: "LoaderCircle", Unlock: "LockOpen", Slack: "Slack" };

const indexes = new Map();

const tokenize = (s) => (s.match(/[A-Z][a-z]*|[a-z]+|\d+/g) || []).filter((t) => !/^\d+$/.test(t));
const tokenKey = (tokens) => [...tokens].sort().join("|");

function packIndex(pack) {
  if (indexes.has(pack)) return indexes.get(pack);
  const raw = ICON_DATA.packs[pack];
  if (!raw) {
    indexes.set(pack, null);
    return null;
  }
  const names = raw.split(" ");
  const prefix = names[0].match(/^[A-Z][a-z]*\d*/)?.[0] ?? "";
  const set = new Set(names);
  const byKey = new Map();
  const entries = names.map((name) => {
    const tokens = tokenize(name.slice(prefix.length));
    const key = tokenKey(tokens);
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(name);
    return { name, tokens: new Set(tokens) };
  });
  const index = { prefix, set, byKey, entries, names };
  indexes.set(pack, index);
  return index;
}

export function closestIcon(pack, wanted) {
  const index = packIndex(pack);
  if (!index || index.set.has(wanted)) return null;
  const bare = wanted.startsWith(index.prefix) ? wanted.slice(index.prefix.length) : wanted;

  const synonym = SYNONYMS[bare] && index.prefix + SYNONYMS[bare];
  if (synonym && index.set.has(synonym)) return synonym;

  const tokens = tokenize(bare);
  const same = index.byKey.get(tokenKey(tokens));
  if (same?.length) return [...same].sort((a, b) => a.length - b.length || a.localeCompare(b))[0];

  let best = null;
  let bestScore = 0;
  const want = new Set(tokens);
  for (const { name, tokens: have } of index.entries) {
    let hit = 0;
    for (const t of want) if (have.has(t)) hit++;
    const score = hit / (want.size + have.size - hit || 1);
    if (score > bestScore || (score === bestScore && best && name.length < best.length)) {
      best = name;
      bestScore = score;
    }
  }
  if (best && bestScore >= 0.5) return best;

  return ["Circle", "Square", "Star"].map((n) => index.prefix + n).find((n) => index.set.has(n)) ?? index.names[0];
}

const IMPORT_RE = /import\s*\{([^}]*)\}\s*from\s*(["'])(react-icons\/[\w-]+|lucide-react)\2/g;

function parseSpecifiers(list) {
  return list
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = /^(?:type\s+)?([\w$]+)(?:\s+as\s+([\w$]+))?$/.exec(s);
      return m ? { name: m[1], alias: m[2] || null } : null;
    });
}

export function fixIconImports(code) {
  if (typeof code !== "string" || (!code.includes("react-icons/") && !code.includes("lucide-react"))) return { code, fixes: [] };
  const fixes = [];

  const out = code.replace(IMPORT_RE, (statement, list, quote, mod) => {
    const specs = parseSpecifiers(list);
    if (specs.some((s) => !s)) return statement;

    if (mod === "lucide-react") {
      if (!packIndex("lu")) return statement;
      const mapped = specs.map((s) => {
        const wanted = "Lu" + s.name;
        const real = packIndex("lu").set.has(wanted) ? wanted : closestIcon("lu", wanted);
        return real && { s, real };
      });
      if (mapped.some((m) => !m)) return statement;
      for (const { s, real } of mapped) fixes.push({ from: s.name, to: real, module: "lucide-react" });
      return `import { ${mapped.map(({ s, real }) => `${real} as ${s.alias || s.name}`).join(", ")} } from ${quote}react-icons/lu${quote}`;
    }

    let pack = mod.slice("react-icons/".length);
    let target = mod;
    if (!ICON_DATA.packs[pack] && PACK_ALIASES[pack]) {
      target = "react-icons/" + PACK_ALIASES[pack];
      pack = PACK_ALIASES[pack];
    }
    const index = packIndex(pack);
    if (!index) return statement;
    let changed = target !== mod;
    const parts = specs.map((s) => {
      const real = index.set.has(s.name) ? null : closestIcon(pack, s.name);
      if (!real) return s.alias ? `${s.name} as ${s.alias}` : s.name;
      changed = true;
      fixes.push({ from: s.name, to: real, module: target });
      return `${real} as ${s.alias || s.name}`;
    });
    return changed ? `import { ${parts.join(", ")} } from ${quote}${target}${quote}` : statement;
  });

  return { code: out, fixes };
}

export function fixProjectIcons(fileData) {
  if (!fileData || typeof fileData !== "object") return fileData;
  let result = fileData;
  for (const [path, file] of Object.entries(fileData)) {
    if (!/\.jsx?$/i.test(path) || typeof file?.code !== "string") continue;
    const { code, fixes } = fixIconImports(file.code);
    if (!fixes.length) continue;
    if (result === fileData) result = { ...fileData };
    result[path] = { ...file, code };
  }
  return result;
}
