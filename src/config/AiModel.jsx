import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold, } from "@google/generative-ai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp",
})

const ChatGenerationConfig = {
    temperature: 1,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 8192,
    responseMimeType: "text/plain",
};

const CodeGenerationConfig = {
    temperature: 1,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 8192,
    responseMimeType: "application/json",
};

export const chatSession = model.startChat({
    ChatGenerationConfig,
    history: [],
});

export const codeSession = model.startChat({
    generationConfig: CodeGenerationConfig,
    history: [
        {
            role: "user",
            parts: [
                { text: "Generate to do app : Generate a Project in React, Create multiple" }
            ],
        },
        {
            role: "model",
            parts: [
                {
                    text: `\`\`\`json{  
                    "projectTitle": "Simple To-Do App",  
                    "technologies": ["React", "Tailwind CSS"],  
                    "features": [    "Add new to-dos",    "Mark to-dos as completed",    "Delete to-dos",    "Filter by completed or active"  ],  
                    "components": [    "App.js",    "TodoList.js",    "TodoItem.js",    "AddTodo.js"  ],  
                    "description": "A simple React application that allows users to manage a list of tasks efficiently."}\`\`\``
                }
            ]
        }
    ],
})