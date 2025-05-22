
import { fileSession } from "@/lib/AiModel";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { prompt } = await req.json();
  try {
    const result = await fileSession.sendMessage(prompt + `
Generate a complete React project using Vite. Do NOT place any files inside a "src/" or "public/" folder — place all files at the root level. Organize components in folders if needed, such as /components/Header.js, but they should be accessible directly from the root. This is to ensure compatibility with Sandpack, which does not recognize files under /src.

Use Tailwind CSS for styling, without any UI libraries or themes unless I request otherwise. Only use the following libraries if required: date-fns, react-chartjs-2, firebase, @google/generative-ai. For icons, only use lucide-react and import them like: import { Heart } from "lucide-react".

Use this image URL for placeholder images: https://archive.org/download/placeholder-image/placeholder-image.jpg

Return the response in JSON format with the following structure:
{
  "projectTitle": "",
  "explanation": "",
  "files": {
    "/App.js": {
      "code": ""
    },
    ...
  },
  "generatedFiles": []
}

Make all UI designs clean, modern, and production-ready. Include appropriate emoji where relevant for better UX. Provide a brief, clear explanation of the project in the "explanation" field.`
    );
    // console.log(JSON.parse(result.response.text()))
    return NextResponse.json(JSON.parse(result.response.text()))
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message })
  }
}