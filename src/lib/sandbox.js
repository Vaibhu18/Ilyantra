
export const SANDBOX_DEPENDENCIES = {
  "react-icons": "5.7.0",
  "react-router-dom": "^7.1.1",
  "date-fns": "^4.1.0",
  "chart.js": "^4.4.7",
  "react-chartjs-2": "^5.3.0",
  firebase: "^11.1.0",
  "@google/generative-ai": "^0.24.1",
};

export const TAILWIND_CDN = "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4";

const CSS_IMPORT = /@import\s+(?:url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)|"([^"]*)"|'([^']*)')[^;]*;?/gi;

export function sanitizeCss(code) {
  if (typeof code !== "string" || !code.includes("@import")) return code;
  return code.replace(CSS_IMPORT, (statement, ...groups) => {
    const target = (groups.slice(0, 5).find((g) => g !== undefined) ?? "").trim();
    const keep = /^(?:https?:)?\/\//i.test(target) || target.startsWith(".") || target.startsWith("/") || target.startsWith("data:");
    return keep ? statement : `/* removed: ${statement.trim().replace(/\*\//g, "").replace(/@import/i, "import")} (not available in the preview) */`;
  });
}

export function prepareSandboxFiles(files) {
  if (!files) return files;
  const out = {};
  for (const [path, file] of Object.entries(files)) {
    const isString = typeof file === "string";
    const source = isString ? file : file?.code;
    if (/\.css$/i.test(path) && typeof source === "string") {
      const cleaned = sanitizeCss(source);
      out[path] = isString ? cleaned : { ...file, code: cleaned };
    } else {
      out[path] = file;
    }
  }
  return out;
}
