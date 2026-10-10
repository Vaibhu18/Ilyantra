import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSessionUser } from "@/lib/auth";

export const json = (data, status = 200) => NextResponse.json(data, { status });

export const fail = (message, status = 400) => json({ success: false, message }, status);

export const isValidId = (id) => typeof id === "string" && mongoose.isValidObjectId(id);

export async function readBody(req) {
    try {
        return await req.json();
    } catch {
        return {};
    }
}

export async function requireUser() {
    const user = await getSessionUser();
    if (!user) return { error: fail("Please sign in to continue.", 401) };
    return { user };
}
