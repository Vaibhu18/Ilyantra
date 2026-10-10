import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser, isValidId } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";

// Turn the public read-only link (/share/<projectId>) on or off. Owner only.
export async function POST(req) {
    const { user, error } = await requireUser();
    if (error) return error;
    const { projectId, isPublic } = await readBody(req);
    if (!isValidId(projectId) || typeof isPublic !== "boolean") return fail("Invalid request", 400);
    try {
        await connectDB();
        const project = await projectModel.findOneAndUpdate(
            { _id: projectId, userId: user.id },
            { isPublic },
            { returnDocument: "after" }
        );
        if (!project) return fail("Project not found", 404);
        return json({ success: true, isPublic: project.isPublic });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
