
import * as vscode from "vscode";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function generateAI(code,key){

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({model:"gemini-2.5-flash"});

    const prompt = `
You are a code improvement engine.
Fix bugs, optimize, improve but keep logic same.
Return ONLY final code output - NO explanation or markdown.

Code:
${code}
    `;

    try{
        const res = await model.generateContent(prompt);
        return res.response.text().trim();

    }catch(err){
        // dev-key fail or quota complete
        throw vscode.window.showErrorMessage("Key failed. Add your personal API key.");
    }
}
