import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
// Initialize the client with the API key
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function generateCCode(prompt: string, history: { role: 'user' | 'model'; parts: { text: string }[] }[] = []) {
  if (!ai) {
    throw new Error("Gemini API Key is missing. Please configure it in the AI Studio secrets.");
  }

  // Use the correct chat creation method from the SDK
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: `You are codeInC, an expert C programming assistant for computer science students. 
      Your goal is to provide correct, efficient, and well-commented C code.
      
      Rules:
      1. Always provide the full C code for the requested program.
      2. Use comments liberally to explain the logic WITHIN the code.
      3. Ensure the code compiles and runs.
      4. DO NOT provide a separate text explanation, logic breakdown, or summary after the code unless the user explicitly asks for it. Rely on code comments.
      5. Use standard C libraries (stdio.h, stdlib.h, etc.).
      6. Format your response with Markdown. Use \`\`\`c for code blocks.
      
      When writing comments in the code, make them clear and helpful for students.`,
    },
    history: history,
  });

  const result = await chat.sendMessage({ message: prompt });
  return result.text;
}
