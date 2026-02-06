import * as vscode from "vscode";

const FREE_LIMIT = 1;

// Fetch developer backup key (GitHub)
async function fetchDeveloperKey() {
    try {
        const res = await fetch("https://raw.githubusercontent.com/Vedantmahore27/scanit-remote/refs/heads/main/devkey.json");
        if (!res.ok) throw new Error();

        /** @type {{key?:string}} */
        const data = await res.json();
        if (!data?.key?.trim()) return null;

        return data.key.trim();
    } catch {
        return null;
    }
}
// Ask key from user input
async function askApiKeyInput() {
    const key = await vscode.window.showInputBox({
        title: "Enter Gemini API Key",
        password: true,
        placeHolder: "Paste your Gemini key",
        ignoreFocusOut: true
    });

    if (!key) return null;
    await vscode.workspace.getConfiguration("scanit").update("apiKey", key.trim(), true);
    vscode.window.showInformationMessage("🔑 Key Saved!");
    return key.trim();
}

const getUserKey = () => vscode.workspace.getConfiguration("scanit").get("apiKey");

// Main logic (single function requested by extension.js)
export async function getKey(context) {

    let key = getUserKey();
    let used = context.globalState.get("scanit_used", 0);

    if (key) return key;                             // user key exists → unlimited

    if (used < FREE_LIMIT) {                         // free trial using developer key
        used++; 
        context.globalState.update("scanit_used", used);
        vscode.window.showInformationMessage(`Free uses left: ${FREE_LIMIT - used}`);
        return await fetchDeveloperKey();
    }

    // Trial exhausted → Ask user
    const pick = await vscode.window.showWarningMessage("Free trial ended. Add your Gemini API key.", "Enter Key");
    if (pick !== "Enter Key") return null;

    return await askApiKeyInput();                   // return user key
}
