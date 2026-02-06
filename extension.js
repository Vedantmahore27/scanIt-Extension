import * as vscode from "vscode";
import { getKey } from "./src/key.js";
import { generateAI } from "./src/ai.js";
import { applyPatch } from "./src/patch.js";

let LAST_OUTPUT = "";
let ORIGINAL_URI = null;
let ORIGINAL_SELECTION = null;
let ORIGINAL_LANGUAGE_ID = "";
let ORIGINAL_INPUT = "";

function resetState() {
    LAST_OUTPUT = "";
    ORIGINAL_URI = null;
    ORIGINAL_SELECTION = null;
    ORIGINAL_LANGUAGE_ID = "";
    ORIGINAL_INPUT = "";
}

async function runReview(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return vscode.window.showErrorMessage("Open a file first!");

    ORIGINAL_URI = editor.document.uri;
    ORIGINAL_LANGUAGE_ID = editor.document.languageId;

    ORIGINAL_SELECTION = editor.selection.isEmpty
        ? null
        : new vscode.Range(editor.selection.start, editor.selection.end);

    ORIGINAL_INPUT = ORIGINAL_SELECTION
        ? editor.document.getText(ORIGINAL_SELECTION)
        : editor.document.getText();

    const key = await getKey(context);
    if (!key) return;

    vscode.window.showInformationMessage("🤖 Reviewing Code...");
    LAST_OUTPUT = await generateAI(ORIGINAL_INPUT, key);

    // If AI returns code identical to original, don't open a preview
    if (LAST_OUTPUT.trim() === ORIGINAL_INPUT.trim()) {
        vscode.window.showInformationMessage("ScanIt didn't find any changes to suggest.");
        resetState();
        return;
    }

    // Diff view: red removed, green added (preview only; no saved file)
    let leftUri = ORIGINAL_URI;
    if (ORIGINAL_SELECTION) {
        const originalDoc = await vscode.workspace.openTextDocument({
            content: ORIGINAL_INPUT,
            language: ORIGINAL_LANGUAGE_ID
        });
        leftUri = originalDoc.uri;
    }

    const suggestionDoc = await vscode.workspace.openTextDocument({
        content: LAST_OUTPUT,
        language: ORIGINAL_LANGUAGE_ID
    });

    await vscode.commands.executeCommand(
        "vscode.diff",
        leftUri,
        suggestionDoc.uri,
        ORIGINAL_SELECTION ? "ScanIt: Review Selection" : "ScanIt: Review Changes",
        { preview: true, viewColumn: vscode.ViewColumn.Beside }
    );
}

export function activate(context) {

    console.log("🚀 ScanIt Activated");

    // status buttons
    const scan = vscode.window.createStatusBarItem(1);
    scan.text = "🔍 ScanIt Review";
    scan.command = "scanit.reviewCode";
    scan.show();

    const applyFix = vscode.window.createStatusBarItem(1);
    applyFix.text = "⚡ Apply Fix";
    applyFix.command = "scanit.applyFix";
    applyFix.show();

    context.subscriptions.push(scan, applyFix);

    // ---------------- Review Code ----------------
    context.subscriptions.push(
        vscode.commands.registerCommand("scanit.reviewCode", async () => runReview(context))
    );

    // Backward-compatible command id (older versions used scanit.review)
    context.subscriptions.push(
        vscode.commands.registerCommand("scanit.review", async () => runReview(context))
    );

    // ---------------- Apply Fix ----------------
    context.subscriptions.push(vscode.commands.registerCommand("scanit.applyFix", async () => {
        if (!LAST_OUTPUT) return vscode.window.showErrorMessage("Run ScanIt first!");

        await applyPatch(ORIGINAL_URI, LAST_OUTPUT, ORIGINAL_SELECTION);

        vscode.window.showInformationMessage("✨ Fix Applied to Original File!");
        
        resetState();

        vscode.commands.executeCommand("cursorTop");
    }));
}

export function deactivate(){}
