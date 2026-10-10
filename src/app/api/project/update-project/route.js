import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";

export async function POST(req) {
    const { user, error } = await requireUser();
    if (error) return error;
    const { projectId, newMessage, fileData } = await readBody(req);
    if (!isValidId(projectId)) return fail("Invalid project id", 400);
    try {
        await connectDB();
        const project = await projectModel.findOne({ _id: projectId, userId: user.id });
        if (!project) return fail("Project not found", 404);
        if (Array.isArray(newMessage)) {
            project.messages.push(...newMessage.map((m) => ({ role: m.role, content: String(m.content) })));
        }
        if (fileData) project.fileData = fileData;
        await project.save();
        return json({ success: true, project });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
