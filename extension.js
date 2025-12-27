import * as vscode from "vscode";
import { getKey } from "./src/key.js";
import { generateAI } from "./src/ai.js";
import { applyPatch } from "./src/patch.js";

let LAST_OUTPUT = "";
let ORIGINAL_URI = null;

export function activate(context) {

    console.log("🚀 ScanIt Activated");

    // status buttons
    const scan = vscode.window.createStatusBarItem(1);
    scan.text = "🔍 ScanIt Review";
    scan.command = "scanit.review";
    scan.show();

    const applyFix = vscode.window.createStatusBarItem(1);
    applyFix.text = "⚡ Apply Fix";
    applyFix.command = "scanit.applyFix";
    applyFix.show();

    context.subscriptions.push(scan, applyFix);

    // ---------------- Review Code ----------------
    context.subscriptions.push(vscode.commands.registerCommand("scanit.review", async () => {
        
        const editor = vscode.window.activeTextEditor;
        if (!editor) return vscode.window.showErrorMessage("Open a file first!");

        ORIGINAL_URI = editor.document.uri;
        const code = editor.selection.isEmpty
            ? editor.document.getText()
            : editor.document.getText(editor.selection);

        const key = await getKey(context);
        if (!key) return;

        vscode.window.showInformationMessage("🤖 Reviewing Code...");
        LAST_OUTPUT = await generateAI(code, key);

        const left = await vscode.workspace.openTextDocument({ content: code });
        const right = await vscode.workspace.openTextDocument({ content: LAST_OUTPUT });

        vscode.commands.executeCommand("vscode.diff", left.uri, right.uri, "ScanIt — Suggestions", {
            preview:false,
            viewColumn: vscode.ViewColumn.Beside
        });
    }));

    // ---------------- Apply Fix ----------------
    context.subscriptions.push(vscode.commands.registerCommand("scanit.applyFix", async () => {
        if (!LAST_OUTPUT) return vscode.window.showErrorMessage("Run ScanIt first!");

        await applyPatch(ORIGINAL_URI, LAST_OUTPUT);

        vscode.window.showInformationMessage("✨ Fix Applied to Original File!");
        LAST_OUTPUT = "";
        ORIGINAL_URI = null;

        vscode.commands.executeCommand("cursorTop");
    }));
}

export function deactivate(){}
