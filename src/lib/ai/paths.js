
export const LIMITS = {
  maxFiles: 60,
  maxPathLength: 160,
  maxFileChars: 250_000,
  maxPromptChars: 4_000,
};

export function sanitizePath(input) {
  if (typeof input !== "string") return null;
  let p = input.trim().replace(/\\/g, "/");
  if (!p || p.length > LIMITS.maxPathLength) return null;
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  const parts = p.split("/").slice(1);
  if (parts.some((s) => s === "" || s === "." || s === ".." || s === "node_modules")) return null;
  if (/[\0<>:"|?*]/.test(p)) return null;
  return p;
}

export function mergeFiles(existing, written, deleted) {
  const out = { ...(existing || {}) };
  for (const path of deleted) delete out[path];
  for (const [path, code] of Object.entries(written)) out[path] = { code };
  return out;
}
