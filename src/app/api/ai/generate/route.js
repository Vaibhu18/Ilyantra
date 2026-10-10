import { connectDB } from "@/lib/dbConfig";
import { fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import { rateLimit } from "@/lib/rateLimit";
import projectModel from "@/models/projectModel";
import { GenerationParser } from "@/lib/ai/streamParser";
import { LIMITS, mergeFiles, sanitizePath } from "@/lib/ai/paths";
import { buildContents } from "@/lib/ai/prompts";
import { resolveModel } from "@/lib/ai/models";
import { friendlyAiError, streamAI } from "@/lib/ai";
import { smallTalkReply } from "@/lib/ai/intent";
import { fixProjectIcons } from "@/lib/ai/icons";
import { applyHunks } from "@/lib/ai/applyEdits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * POST /api/ai/generate   { prompt, projectId?, model? }
 *
 * One streaming call replaces the old generate-text + generate-files pair (which ran one
 * after the other and shared a single global chat session between all users).
 * The response is NDJSON – one JSON event per line:
 *
 *   project      { project, isNew }       project row exists (for a NEW project this is sent once the
 *                                         model starts building, so a chat-only answer never opens one)
 *   reply        { message }              chat-only answer to a new prompt (greeting, question, too vague):
 *                                         nothing was built or saved
 *   title        { value }
 *   explanation  { delta }                chat reply, streamed
 *   file-start   { path }
 *   file-delta   { path, delta }          code streamed as the model writes it
 *   file-end     { path, code }
 *   delete       { path }
 *   done         { project, fileData, messages }   everything has been saved
 *   error        { message }
 */
export async function POST(req) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await readBody(req);
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) return fail("Please describe what you want to build.", 400);
  if (prompt.length > LIMITS.maxPromptChars) {
    return fail(`Prompt is too long (max ${LIMITS.maxPromptChars} characters).`, 400);
  }

  // Greetings / thanks / "who are you" are not build requests: answer instantly, without the model,
  // the rate limit or a project row. (Follow-ups inside an existing project always go to the model.)
  if (!body.projectId) {
    const message = smallTalkReply(prompt);
    if (message) {
      return new Response(JSON.stringify({ type: "reply", message }) + "\n", {
        headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
  }

  const limit = Number(process.env.RATE_LIMIT_PER_HOUR) || 20;
  const rl = rateLimit(`gen:${user.id}`, limit, 60 * 60 * 1000);
  if (!rl.ok) {
    const res = fail(`Generation limit reached. Try again in ${Math.ceil(rl.retryAfterSec / 60)} min.`, 429);
    res.headers.set("Retry-After", String(rl.retryAfterSec));
    return res;
  }

  let project = null;
  let isNew = false;
  try {
    await connectDB();
    if (body.projectId) {
      if (!isValidId(body.projectId)) return fail("Invalid project id", 400);
      project = await projectModel.findOne({ _id: body.projectId, userId: user.id });
      if (!project) return fail("Project not found", 404);
    } else {
      project = await projectModel.create({
        userId: user.id,
        title: prompt.slice(0, 60),
        messages: [],
        fileData: {},
      });
      isNew = true;
    }
  } catch (e) {
    console.error("generate: database error", e);
    return fail("Database unavailable. Please try again.", 503);
  }

  const model = resolveModel(body.model);
  const existingFiles = project.fileData || {};
  const contents = buildContents(project.messages.map((m) => ({ role: m.role, content: m.content })), prompt, existingFiles);

  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort());
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (event) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          closed = true;
        }
      };
      // keeps proxies from closing the connection while the model is still "thinking"
      const heartbeat = setInterval(() => send({ type: "ping" }), 15000);

      let parser = new GenerationParser();
      const written = {};
      const deleted = [];
      const sizes = {};
      const failedEdits = new Map(); // path → why an <edit> block could not be applied
      let title = null;
      let explanation = "";
      let truncated = false;

      // A new project is only announced once the model actually starts building (title / first file).
      // Until then explanation text is held back: if the model only chats, it becomes a "reply".
      let announced = !isNew;
      const held = [];
      const announce = () => {
        if (announced) return;
        announced = true;
        send({ type: "project", isNew, project: { _id: project._id.toString(), title: project.title } });
        held.splice(0).forEach(send);
      };

      const handle = (events) => {
        for (const ev of events) {
          if (ev.type === "title") {
            title = ev.value.slice(0, 80);
            announce();
            send({ type: "title", value: title });
          } else if (ev.type === "explanation") {
            if (explanation.length < 8000) {
              explanation += ev.delta;
              const out = { type: "explanation", delta: ev.delta };
              if (announced) send(out);
              else held.push(out);
            }
          } else if (ev.type === "delete") {
            const path = sanitizePath(ev.path);
            if (path) {
              announce();
              deleted.push(path);
              send({ type: "delete", path });
            }
          } else if (ev.type === "edit-start") {
            // a targeted change to an existing file: shown as "working on <file>" until the patch is applied
            const path = sanitizePath(ev.path);
            if (!path) continue;
            announce();
            send({ type: "file-start", path });
          } else if (ev.type === "edit-end") {
            const path = sanitizePath(ev.path);
            if (!path) continue;
            const base = path in written ? written[path] : existingFiles[path]?.code;
            if (ev.truncated) {
              failedEdits.set(path, "the edit was cut off");
              continue;
            }
            if (typeof base !== "string") {
              failedEdits.set(path, "the file does not exist (new files need a <file> block)");
              continue;
            }
            const result = applyHunks(base, ev.hunks);
            if (result.error) {
              failedEdits.set(path, result.error);
              continue;
            }
            if (result.code.length > LIMITS.maxFileChars) throw new Error("A generated file was too large.");
            failedEdits.delete(path);
            written[path] = result.code;
            send({ type: "file-end", path, code: result.code });
          } else {
            // file-start / file-delta / file-end
            const path = sanitizePath(ev.path);
            if (!path) continue;
            if (ev.type === "file-start") {
              if (Object.keys(written).length >= LIMITS.maxFiles) throw new Error("Too many files generated.");
              sizes[path] = 0;
              announce();
              send({ type: "file-start", path });
            } else if (ev.type === "file-delta") {
              sizes[path] = (sizes[path] || 0) + ev.delta.length;
              if (sizes[path] > LIMITS.maxFileChars) throw new Error("A generated file was too large.");
              send({ type: "file-delta", path, delta: ev.delta });
            } else if (ev.type === "file-end") {
              if (ev.truncated) truncated = true;
              written[path] = ev.code;
              send({ type: "file-end", path, code: ev.code });
            }
          }
        }
      };

      try {
        if (announced) send({ type: "project", isNew, project: { _id: project._id.toString(), title: project.title } });

        let raw = "";
        for await (const chunk of streamAI({ model, contents, signal: abort.signal })) {
          raw += chunk;
          handle(parser.push(chunk));
        }
        handle(parser.end());

        // Some <edit> blocks did not match the file (wrong text, ambiguous, cut off). Rather than fail the
        // whole request, ask the model once for the complete file(s) and use those instead.
        if (failedEdits.size && !abort.signal.aborted) {
          const paths = [...failedEdits.keys()];
          const why = [...failedEdits].map(([p, r]) => `${p}: ${r}`).join("; ");
          console.warn("generate: edit(s) could not be applied, asking for full files –", why);
          failedEdits.clear();
          parser = new GenerationParser();
          const retry = [
            ...contents,
            { role: "model", parts: [{ text: raw }] },
            {
              role: "user",
              parts: [{
                text: `Some of your <edit> blocks could not be applied (${why}). Reply again with ONLY complete <file path="…"> blocks – the whole updated file, no <edit>, no <title>, no <explanation> – for: ${paths.join(", ")}.`,
              }],
            },
          ];
          for await (const chunk of streamAI({ model, contents: retry, signal: abort.signal })) handle(parser.push(chunk));
          handle(parser.end());
          if (failedEdits.size) {
            throw Object.assign(new Error("edit failed"), {
              friendly: `Could not apply the change to ${[...failedEdits.keys()].join(", ")}. Please try again or rephrase.`,
            });
          }
        }

        if (abort.signal.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });
        if (truncated) {
          throw Object.assign(new Error("truncated"), {
            friendly: "The answer was cut off because the app was too big. Try a smaller request.",
          });
        }
        // the model chose to just talk (greeting, question, too vague) – show its answer, keep nothing
        if (!announced) {
          const message = explanation.trim();
          if (!message) {
            throw Object.assign(new Error("empty"), {
              friendly: "The model did not return anything. Try rephrasing your request.",
            });
          }
          await projectModel.deleteOne({ _id: project._id }).catch(() => {});
          send({ type: "reply", message });
          return;
        }

        const changedFiles = Object.keys(written).length + deleted.length;
        if (!changedFiles && isNew) {
          throw Object.assign(new Error("empty"), {
            friendly: "The model did not return any code. Try rephrasing your request.",
          });
        }

        project.messages.push(
          { role: "user", content: prompt },
          { role: "model", content: explanation.trim() || "Done." }
        );
        if (changedFiles) {
          // repairs icon imports that do not exist (they would crash the preview with "Element type is invalid")
          project.fileData = fixProjectIcons(mergeFiles(existingFiles, written, deleted));
          project.markModified("fileData");
        }
        if (isNew && title) project.title = title;
        await project.save();

        send({
          type: "done",
          project: { _id: project._id.toString(), title: project.title, isPublic: project.isPublic },
          fileData: project.fileData || {},
          messages: project.messages.map((m) => ({ role: m.role, content: m.content })),
        });
      } catch (e) {
        const aborted = abort.signal.aborted || e?.name === "AbortError";
        if (!aborted) console.error("generate: failed", e);
        // don't leave an empty project behind in the sidebar
        if (isNew) await projectModel.deleteOne({ _id: project._id }).catch(() => {});
        if (!aborted) send({ type: "error", message: e?.friendly || friendlyAiError(e) });
      } finally {
        clearInterval(heartbeat);
        closed = true;
        try {
          controller.close();
        } catch {}
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
