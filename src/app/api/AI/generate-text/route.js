import { chatSession } from "@/config/AiModel";
import { NextResponse } from "next/server";

const defaultPrompt = ` 'You are a AI Assistant and experience in React Development.
                        GUIDELINES:
                            - Tell user what your are building
                            - response less than 30 lines. 
                            - Skip code examples and commentary
                            - Mention Points listwise what your are building
                            - Give response structurable i am using REACTMARKDOWN'`

export async function POST(req) {
    const { prompt } = await req.json();
    try {
        const result = await chatSession.sendMessage(prompt + defaultPrompt)
        const resp = await result.response.text()
        console.log(resp)
        return NextResponse.json({ success: true, result: resp })
    } catch (error) {
        return NextResponse.json({ success: false, message: "Internal Servr Error" });
    }
}