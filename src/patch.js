import * as vscode from "vscode";

export async function applyPatch(uri, newCode, range = null) {

    const doc = await vscode.workspace.openTextDocument(uri);
    
    // Find existing editor or create one, but don't show it as a new tab
    let editor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === uri.toString());
    if (!editor) {
        editor = await vscode.window.showTextDocument(doc);
    }

    const fullRange = new vscode.Range(
        doc.positionAt(0),
        doc.positionAt(doc.getText().length)
    );

    /** @type {vscode.Range} */
    const targetRange = range ?? fullRange;

    // Replace content so "green" is kept and "red" is removed exactly
    await editor.edit(edit => {
        edit.replace(targetRange, newCode);
    });
}
