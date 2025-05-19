import { connectDB } from "@/config/dbConfig";
import userModel from "@/models/userModel";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req) {
    const session = await getServerSession(authOptions);
    const { email } = await req.json();
    try {
        await connectDB();
        const user = await userModel.findOne({ email })
        if (!user) return NextResponse.json({ success: false, message: "Unauthorized user" })
        return NextResponse.json({ success: true, user })
    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}