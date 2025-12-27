import * as vscode from "vscode";
import { diffLines } from "diff";

// 1. show preview
export async function showDiff(oldCode, newCode) {
    const left = await vscode.workspace.openTextDocument({ content: oldCode });
    const right = await vscode.workspace.openTextDocument({ content: newCode });

    vscode.commands.executeCommand("vscode.diff", left.uri, right.uri, "ScanIt — Suggestions", {
        preview:false,
        viewColumn:vscode.ViewColumn.Beside
    });
}

// 2. close older diff
export async function closePreviousDiff() {
    for(const group of vscode.window.tabGroups.all)
        for(const tab of group.tabs)
            if(tab.input instanceof vscode.TabInputTextDiff)
                await vscode.window.tabGroups.close(tab);
}

// 3. Apply only changed part to original file
export async function applyFixPatch(uri,newCode){

    const doc = await vscode.workspace.openTextDocument(uri);
    const editor = await vscode.window.showTextDocument(doc);

    const original = doc.getText();
    const patches = diffLines(original,newCode);

    await editor.edit(edit => {
        let pos = 0;
        patches.forEach(p => {
            if(p.added){
                edit.insert(doc.positionAt(pos), p.value);
                pos += p.value.length;
            }
            else if(p.removed){
                const start = doc.positionAt(pos);
                const end   = doc.positionAt(pos + p.value.length);
                edit.delete(new vscode.Range(start,end));
            }
            else pos += p.value.length;
        });
    });
}
