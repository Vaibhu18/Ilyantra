import { connectDB } from "@/lib/dbConfig";
import projectModel from "@/models/projectModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { userId } = await req.json();
    try {
        await connectDB();
        const projects = await projectModel.find({ userId })
        return NextResponse.json({ success: true, projects });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Server Error" });
    }
}