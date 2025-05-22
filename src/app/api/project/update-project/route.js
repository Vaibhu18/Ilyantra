import { connectDB } from "@/lib/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { projectId, newMessage, fileData } = await req.json();
    try {
        await connectDB();
        const project = await projectModel.findById(projectId);
        project.messages = [...project.messages, ...newMessage]
        project.fileData = fileData;
        await project.save();
        return NextResponse.json({ success: true, project });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Server Error" });
    }
}