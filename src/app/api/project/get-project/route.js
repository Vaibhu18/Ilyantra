import { connectDB } from "@/config/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { projectId } = await req.json();
    try {
        await connectDB();
        const project = await projectModel.findById(projectId);

        if (!project) return NextResponse.json({ success: false, message: "Project not found" });

        return NextResponse.json({ success: true, message: "Project found", project });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Server Error" });
    }
}