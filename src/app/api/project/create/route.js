import { connectDB } from "@/lib/dbConfig";
import { json, fail, readBody, requireUser } from "@/lib/apiResponse";
import projectModel from "@/models/projectModel";

export async function POST(req) {
    const { user, error } = await requireUser();
    if (error) return error;
    const { title, message, fileData } = await readBody(req);
    if (!Array.isArray(message) || !message.length) return fail("message is required", 400);
    try {
        await connectDB();
        const newProject = await projectModel.create({
            title: String(title || "New Chat").slice(0, 120),
            userId: user.id,
            messages: message.map((m) => ({ role: m.role, content: String(m.content) })),
            fileData,
        });
        return json({ success: true, message: "New Project Create", newProject });
    } catch (e) {
        console.error(e);
        return fail("Internal Server Error", 500);
    }
}
