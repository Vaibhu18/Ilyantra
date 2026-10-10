import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";
import { fixProjectIcons } from "@/lib/ai/icons";

export async function POST(req) {
    const { user, error } = await requireUser();
    if (error) return error;
    const { projectId } = await readBody(req);
    if (!isValidId(projectId)) return fail("Invalid project id", 400);
    try {
        await connectDB();
        const project = await projectModel.findOne({ _id: projectId, userId: user.id }).lean();
        if (!project) return fail("Project not found", 404);
        // apps saved before the icon check existed may import icons that do not exist – repair on the way out
        project.fileData = fixProjectIcons(project.fileData);
        return json({ success: true, project });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
