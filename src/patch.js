import * as vscode from "vscode";
import { diffLines } from "diff";

export async function applyPatch(uri,newCode){

    const doc = await vscode.workspace.openTextDocument(uri);
    const editor = await vscode.window.showTextDocument(doc);
    const original = doc.getText();

    const patches = diffLines(original,newCode);

    await editor.edit(edit => {
        let pos=0;
        patches.forEach(p=>{
            if(p.added){
                edit.insert(doc.positionAt(pos),p.value);
                pos+=p.value.length;
            }
            else if(p.removed){
                edit.delete(new vscode.Range(
                    doc.positionAt(pos),
                    doc.positionAt(pos + p.value.length)
                ));
            }
            else pos+=p.value.length;
        });
    });
}
