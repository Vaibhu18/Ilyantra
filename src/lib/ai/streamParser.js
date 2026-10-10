const FILE_OPEN = /^<file\s+path\s*=\s*(["'])(.*?)\1\s*>/;
const EDIT_OPEN = /^<edit\s+path\s*=\s*(["'])(.*?)\1\s*>/;
const DELETE_TAG = /^<delete\s+path\s*=\s*(["'])(.*?)\1\s*\/?>(\s*<\/delete>)?/;

const TITLE_CLOSE = "</title>";
const EXPL_CLOSE = "</explanation>";
const FILE_CLOSE = "</file>";
const EDIT_CLOSE = "</edit>";

export function parseHunks(body) {
  const text = body.replace(/\r\n/g, "\n");
  const hunks = [];
  const re = /<{5,9} ?SEARCH\n([\s\S]*?)\n?={5,9}\n([\s\S]*?)\n?>{5,9} ?REPLACE/g;
  let m;
  while ((m = re.exec(text))) hunks.push({ search: m[1], replace: m[2] });
  return hunks;
}

function partialSuffix(text, token) {
  const max = Math.min(text.length, token.length - 1);
  for (let len = max; len > 0; len--) {
    if (token.startsWith(text.slice(text.length - len))) return len;
  }
  return 0;
}

function couldBecomeOpener(text) {
  if (text.length > 400) return false;
  for (const name of ["<title>", "<explanation>"]) {
    if (name.startsWith(text)) return true;
  }
  if (/^<(f(i(l(e(\s[^>]*)?)?)?)?)?$/.test(text)) return true;
  if (/^<(d(e(l(e(t(e(\s[^>]*)?)?)?)?)?)?)?$/.test(text)) return true;
  if (/^<(e(d(i(t(\s[^>]*)?)?)?)?)?$/.test(text)) return true;
  return false;
}

export function normalizeCode(raw) {
  let code = raw.replace(/\r\n/g, "\n");
  code = code.replace(/^\s*```[\w+-]*[ \t]*\n/, "");
  code = code.replace(/\n?```[ \t]*\s*$/, "");
  code = code.replace(/^\n+/, "").replace(/\s+$/, "");
  return code + "\n";
}

export class GenerationParser {
  constructor() {
    this.buffer = "";
    this.state = "root";
    this.editPath = null;
    this.editBody = "";
    this.titleText = "";
    this.filePath = null;
    this.fileCode = "";
    this.fileStarted = false;
  }

  push(chunk) {
    this.buffer += chunk;
    return this.#drain(false);
  }

  end() {
    return this.#drain(true);
  }

  #drain(final) {
    const events = [];
    let progressed = true;
    while (progressed) {
      progressed = false;
      if (this.state === "root") progressed = this.#root(events, final);
      else if (this.state === "title") progressed = this.#title(events, final);
      else if (this.state === "explanation") progressed = this.#explanation(events, final);
      else if (this.state === "file") progressed = this.#file(events, final);
      else if (this.state === "edit") progressed = this.#edit(events, final);
    }
    return events;
  }

  #root(events, final) {
    const lt = this.buffer.indexOf("<");
    if (lt === -1) {
      this.buffer = "";
      return false;
    }
    this.buffer = this.buffer.slice(lt);
    const b = this.buffer;

    if (b.startsWith("<title>")) {
      this.buffer = b.slice("<title>".length);
      this.state = "title";
      this.titleText = "";
      return true;
    }
    if (b.startsWith("<explanation>")) {
      this.buffer = b.slice("<explanation>".length);
      this.state = "explanation";
      return true;
    }
    let m = FILE_OPEN.exec(b);
    if (m) {
      this.buffer = b.slice(m[0].length);
      this.state = "file";
      this.filePath = m[2].trim();
      this.fileCode = "";
      this.fileStarted = false;
      events.push({ type: "file-start", path: this.filePath });
      return true;
    }
    m = EDIT_OPEN.exec(b);
    if (m) {
      this.buffer = b.slice(m[0].length);
      this.state = "edit";
      this.editPath = m[2].trim();
      this.editBody = "";
      events.push({ type: "edit-start", path: this.editPath });
      return true;
    }
    m = DELETE_TAG.exec(b);
    if (m) {
      this.buffer = b.slice(m[0].length);
      events.push({ type: "delete", path: m[2].trim() });
      return true;
    }
    if (!final && couldBecomeOpener(b)) return false;
    this.buffer = b.slice(1);
    return b.length > 1;
  }

  #title(events, final) {
    const idx = this.buffer.indexOf(TITLE_CLOSE);
    if (idx === -1) {
      if (final) {
        this.titleText += this.buffer;
        this.buffer = "";
        events.push({ type: "title", value: this.titleText.trim() });
        this.state = "root";
      }
      return false;
    }
    this.titleText += this.buffer.slice(0, idx);
    this.buffer = this.buffer.slice(idx + TITLE_CLOSE.length);
    events.push({ type: "title", value: this.titleText.trim() });
    this.state = "root";
    return true;
  }

  #explanation(events, final) {
    const idx = this.buffer.indexOf(EXPL_CLOSE);
    if (idx !== -1) {
      const delta = this.buffer.slice(0, idx);
      if (delta) events.push({ type: "explanation", delta });
      this.buffer = this.buffer.slice(idx + EXPL_CLOSE.length);
      this.state = "root";
      return true;
    }
    const hold = final ? 0 : partialSuffix(this.buffer, EXPL_CLOSE);
    const safe = this.buffer.length - hold;
    if (safe > 0) {
      events.push({ type: "explanation", delta: this.buffer.slice(0, safe) });
      this.buffer = this.buffer.slice(safe);
    }
    if (final) this.state = "root";
    return false;
  }

  #file(events, final) {
    if (!this.fileStarted) {
      if (this.buffer.startsWith("\r\n")) {
        this.buffer = this.buffer.slice(2);
        this.fileStarted = true;
      } else if (this.buffer.startsWith("\n")) {
        this.buffer = this.buffer.slice(1);
        this.fileStarted = true;
      } else if (this.buffer.length > 0 && this.buffer !== "\r") {
        this.fileStarted = true;
      } else if (!final) {
        return false;
      }
    }

    const idx = this.buffer.indexOf(FILE_CLOSE);
    if (idx !== -1) {
      this.#emitFileDelta(events, this.buffer.slice(0, idx));
      this.buffer = this.buffer.slice(idx + FILE_CLOSE.length);
      this.#closeFile(events, false);
      return true;
    }
    const hold = final ? 0 : partialSuffix(this.buffer, FILE_CLOSE);
    const safe = this.buffer.length - hold;
    if (safe > 0) {
      this.#emitFileDelta(events, this.buffer.slice(0, safe));
      this.buffer = this.buffer.slice(safe);
    }
    if (final) {
      if (this.buffer) {
        this.#emitFileDelta(events, this.buffer);
        this.buffer = "";
      }
      this.#closeFile(events, true);
    }
    return false;
  }

  #edit(events, final) {
    this.editBody += this.buffer;
    this.buffer = "";
    const idx = this.editBody.indexOf(EDIT_CLOSE);
    if (idx !== -1) {
      const body = this.editBody.slice(0, idx);
      this.buffer = this.editBody.slice(idx + EDIT_CLOSE.length);
      events.push({ type: "edit-end", path: this.editPath, hunks: parseHunks(body), truncated: false });
      this.state = "root";
      this.editPath = null;
      this.editBody = "";
      return true;
    }
    if (final) {
      events.push({ type: "edit-end", path: this.editPath, hunks: parseHunks(this.editBody), truncated: true });
      this.state = "root";
      this.editPath = null;
      this.editBody = "";
    }
    return false;
  }

  #emitFileDelta(events, delta) {
    if (!delta) return;
    this.fileCode += delta;
    events.push({ type: "file-delta", path: this.filePath, delta });
  }

  #closeFile(events, truncated) {
    events.push({
      type: "file-end",
      path: this.filePath,
      code: normalizeCode(this.fileCode),
      truncated,
    });
    this.state = "root";
    this.filePath = null;
    this.fileCode = "";
  }
}
