import { SANDBOX_DEPENDENCIES, sanitizeCss } from "./sandbox.js";

const VERSIONS = {
  react: "^19.3.0",
  "react-dom": "^19.3.0",
  vite: "^8.3.4",
  "@vitejs/plugin-react": "^6.1.2",
  tailwindcss: "^4.3.3",
  "@tailwindcss/vite": "^4.3.3",
};

const IMPORT_RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\(\s*)["']([^"'./][^"']*)["']/g;

export function slugify(text) {
  return (
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "ilyantra-app"
  );
}

export function detectPackages(fileData) {
  const found = new Set();
  for (const [path, file] of Object.entries(fileData || {})) {
    if (!/\.(jsx?|mjs|cjs)$/.test(path)) continue;
    for (const m of (file?.code || "").matchAll(IMPORT_RE)) {
      const spec = m[1];
      const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
      if (name && !["react", "react-dom"].includes(name)) found.add(name);
    }
  }
  return [...found].sort();
}

function toSrcPath(path) {
  const p = path.replace(/^\//, "");
  return "src/" + p.replace(/\.js$/, ".jsx");
}

function rewriteLocalImports(code) {
  return code.replace(/(["'])(\.{1,2}\/[^"']*?)\.js\1/g, "$1$2.jsx$1");
}

export function buildViteProject(fileData, title = "Ilyantra app") {
  const files = {};
  const source = { ...(fileData || {}) };
  const name = slugify(title);

  const dependencies = { react: VERSIONS.react, "react-dom": VERSIONS["react-dom"] };
  for (const pkg of detectPackages(source)) dependencies[pkg] = SANDBOX_DEPENDENCIES[pkg] || "latest";
  if (source["/package.json"]?.code) {
    try {
      const extra = JSON.parse(source["/package.json"].code).dependencies || {};
      for (const [pkg, ver] of Object.entries(extra)) {
        if (!["react", "react-dom"].includes(pkg)) dependencies[pkg] = ver;
      }
    } catch {
    }
  }
  const sortedDeps = Object.fromEntries(Object.entries(dependencies).sort(([a], [b]) => a.localeCompare(b)));

  files["package.json"] =
    JSON.stringify(
      {
        name,
        private: true,
        version: "0.0.0",
        type: "module",
        scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
        dependencies: sortedDeps,
        devDependencies: {
          "@tailwindcss/vite": VERSIONS["@tailwindcss/vite"],
          "@vitejs/plugin-react": VERSIONS["@vitejs/plugin-react"],
          tailwindcss: VERSIONS.tailwindcss,
          vite: VERSIONS.vite,
        },
      },
      null,
      2
    ) + "\n";

  files["vite.config.js"] = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

  files["index.html"] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${String(title).replace(/[<>&"]/g, "")}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`;

  files["src/tailwind.css"] = `@import "tailwindcss";\n`;

  if (source["/index.js"]?.code) {
    files["src/main.jsx"] = `import "./tailwind.css";\n` + rewriteLocalImports(source["/index.js"].code);
  } else {
    const hasStyles = !!source["/styles.css"];
    files["src/main.jsx"] = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./tailwind.css";
${hasStyles ? 'import "./styles.css";\n' : ""}import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;
  }

  for (const [path, file] of Object.entries(source)) {
    if (["/index.js", "/package.json", "/public/index.html"].includes(path)) continue;
    let code = file?.code ?? "";
    if (path.startsWith("/public/")) {
      files[path.slice(1)] = code;
      continue;
    }
    if (/\.css$/.test(path)) code = sanitizeCss(code).replace(/^\s*@tailwind\s+[a-z]+;?\s*$/gm, "");
    else if (/\.js$/.test(path)) code = rewriteLocalImports(code);
    files[toSrcPath(path)] = code;
  }

  files[".gitignore"] = "node_modules\ndist\n.DS_Store\n";
  files["README.md"] = `# ${title}

Generated with Ilyantra – an AI app builder.

\`\`\`bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in ./dist
\`\`\`

Stack: React 19, Vite, Tailwind CSS v4.
`;
  return files;
}
