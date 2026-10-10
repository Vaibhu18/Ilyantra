
function indexesOf(text, search) {
  const found = [];
  for (let i = text.indexOf(search); i !== -1; i = text.indexOf(search, i + 1)) found.push(i);
  return found;
}

const indentOf = (line) => /^[ \t]*/.exec(line)[0];

function findByLines(sourceLines, searchText) {
  const want = searchText.split("\n");
  while (want.length && !want[0].trim()) want.shift();
  while (want.length && !want[want.length - 1].trim()) want.pop();
  if (!want.length) return "the SEARCH block is empty";
  const trimmed = want.map((l) => l.trim());

  const hits = [];
  for (let i = 0; i + want.length <= sourceLines.length; i++) {
    let ok = true;
    for (let j = 0; j < want.length; j++) {
      if (sourceLines[i + j].trim() !== trimmed[j]) {
        ok = false;
        break;
      }
    }
    if (ok) hits.push(i);
  }
  if (hits.length === 1) return { start: hits[0], count: want.length, searchIndent: indentOf(want.find((l) => l.trim())) };
  return hits.length ? `the SEARCH text matches ${hits.length} places` : "the SEARCH text was not found";
}

export function applyHunks(source, hunks) {
  if (!hunks?.length) return { error: "the edit contains no SEARCH / REPLACE blocks" };
  let text = String(source ?? "").replace(/\r\n/g, "\n");

  for (let n = 0; n < hunks.length; n++) {
    const { search, replace } = hunks[n];
    const label = `edit ${n + 1}`;

    if (!search.trim()) {
      if (!text.trim()) {
        text = replace;
        continue;
      }
      return { error: `${label}: the SEARCH block is empty` };
    }

    const exact = indexesOf(text, search);
    if (exact.length === 1) {
      text = text.slice(0, exact[0]) + replace + text.slice(exact[0] + search.length);
      continue;
    }
    if (exact.length > 1) return { error: `${label}: the SEARCH text matches ${exact.length} places – include more surrounding lines` };

    const lines = text.split("\n");
    const hit = findByLines(lines, search);
    if (typeof hit === "string") return { error: `${label}: ${hit}` };

    const targetIndent = indentOf(lines[hit.start]);
    const replacement = replace.split("\n").map((l) => (l.trim() && l.startsWith(hit.searchIndent) ? targetIndent + l.slice(hit.searchIndent.length) : l));
    lines.splice(hit.start, hit.count, ...(replace === "" ? [] : replacement));
    text = lines.join("\n");
  }
  return { code: text };
}
