import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, isValidId } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";
import { fixProjectIcons } from "@/lib/ai/icons";

// Public endpoint: returns a project only if its owner has shared it. No chat history,
// no user id – just what is needed to render the preview.
export async function POST(req) {
    const { projectId } = await readBody(req);
    if (!isValidId(projectId)) return fail("Invalid project id", 400);
    try {
        await connectDB();
        const project = await projectModel
            .findOne({ _id: projectId, isPublic: true })
            .select("title fileData updatedAt")
            .lean();
        if (!project) return fail("This project is not shared.", 404);
        project.fileData = fixProjectIcons(project.fileData);
        return json({ success: true, project });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
