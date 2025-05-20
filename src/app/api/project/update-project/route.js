import { connectDB } from "@/config/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { projectId, newMessage } = await req.json();
    try {
        await connectDB();
        const result = await projectModel.findById(projectId);
        result.messages.push(newMessage);
        await result.save();
        return NextResponse.json({ success: true, message: "Project Message Updated" });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Server Error" });
    }
}