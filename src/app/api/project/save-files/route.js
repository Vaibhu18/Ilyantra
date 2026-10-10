import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import { LIMITS, sanitizePath } from "@/lib/ai/paths";
import projectModel from "@/models/projectModel";

export const runtime = "nodejs";

/**
 * POST /api/project/save-files   { projectId, files: { "/App.js": "new source", … } }
 *
 * Saves edits the user made in the code editor. Only files that already exist in the project are
 * updated (the editor can change code, not invent paths), so the next AI request builds on the
 * user's version instead of overwriting it.
 */
export async function POST(req) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { projectId, files } = await readBody(req);
  if (!isValidId(projectId)) return fail("Invalid project id", 400);
  if (!files || typeof files !== "object" || Array.isArray(files)) return fail("Nothing to save.", 400);

  const entries = Object.entries(files);
  if (entries.length === 0 || entries.length > LIMITS.maxFiles) return fail("Nothing to save.", 400);

  const clean = {};
  for (const [rawPath, code] of entries) {
    const path = sanitizePath(rawPath);
    if (!path || typeof code !== "string") return fail("Invalid file in request.", 400);
    if (code.length > LIMITS.maxFileChars) return fail(`${path} is too large to save.`, 413);
    clean[path] = code;
  }

  try {
    await connectDB();
    const project = await projectModel.findOne({ _id: projectId, userId: user.id });
    if (!project) return fail("Project not found", 404);

    const fileData = { ...(project.fileData || {}) };
    let changed = 0;
    for (const [path, code] of Object.entries(clean)) {
      if (!(path in fileData)) continue;
      if (fileData[path]?.code === code) continue;
      fileData[path] = { ...fileData[path], code };
      changed++;
    }
    if (changed) {
      project.fileData = fileData;
      project.markModified("fileData");
      await project.save();
    }
    return json({ success: true, saved: changed });
  } catch (e) {
    console.error("save-files failed", e);
    return fail("Could not save your changes. Please try again.", 500);
  }
}
