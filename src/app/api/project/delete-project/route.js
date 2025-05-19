import { connectDB } from "@/config/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { projectId } = await req.json();
    try {
        await connectDB();

        const result = await projectModel.findByIdAndDelete(projectId);

        return NextResponse.json({ success: true, message: "Project Deleted Successfully" });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal sarver error" });
    }
}