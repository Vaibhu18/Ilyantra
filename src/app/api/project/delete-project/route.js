import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";

export async function POST(req) {
    const { user, error } = await requireUser();
    if (error) return error;
    const { projectId } = await readBody(req);
    if (!isValidId(projectId)) return fail("Invalid project id", 400);
    try {
        await connectDB();
        const deleted = await projectModel.findOneAndDelete({ _id: projectId, userId: user.id });
        if (!deleted) return fail("Project not found", 404);
        return json({ success: true, message: "Project Deleted Successfully" });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
