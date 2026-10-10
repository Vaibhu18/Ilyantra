import { connectDB } from "@/lib/dbConfig";
import { json, fail, requireUser } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";

// Lists the signed-in user's projects (newest first). The user id comes from the session,
// never from the request body. fileData is left out: the sidebar only needs titles.
export async function POST() {
    const { user, error } = await requireUser();
    if (error) return error;
    try {
        await connectDB();
        const projects = await projectModel
            .find({ userId: user.id })
            .select("title isPublic createdAt updatedAt")
            .sort({ updatedAt: -1, _id: -1 })
            .limit(200)
            .lean();
        return json({ success: true, projects });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
