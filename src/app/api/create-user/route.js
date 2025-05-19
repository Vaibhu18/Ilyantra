import { connectDB } from "@/config/dbConfig";
import userModel from "@/models/userModel";
import { NextResponse } from "next/server";


export async function POST(req) {
    const { name, email, picture } = await req.json();
    try {
        await connectDB();

        const user = await userModel.findOne({ email })
        if (user) return NextResponse.json({ success: false, message: "User already register" });

        const data = await userModel.create({ name, email, picture })
        return NextResponse.json({ success: true, data })
    } catch (error) {
        return NextResponse.json({ success: false, message: error.message })
    }
}