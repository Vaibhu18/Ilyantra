import { connectDB } from "@/lib/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { userId, title, message, fileData } = await req.json();
    try {
        await connectDB();
        const newProject = await projectModel.create({ title, userId, messages: [...message], fileData })
        return NextResponse.json({ success: true, message: "New Project Create", newProject });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Server Error" });
    }
}