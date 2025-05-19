import { connectDB } from "@/config/dbConfig";
import projectModel from "@/models/projectModel";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function POST(req) {
    const { userId } = await req.json();
    try {
        await connectDB();
        const projects = await projectModel.find({ userId })
        return NextResponse.json({ success: true, projects })
    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}