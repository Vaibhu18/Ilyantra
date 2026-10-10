import { buildViteProject, slugify } from "./exportProject.js";

export async function downloadProjectZip(fileData, title) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const root = slugify(title);
  for (const [path, content] of Object.entries(buildViteProject(fileData, title))) {
    zip.file(`${root}/${path}`, content);
  }
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${root}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
