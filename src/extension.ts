import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('Dot Log extension is now active!');

    const provider = vscode.languages.registerCompletionItemProvider(
        ['javascript', 'typescript', 'javascriptreact', 'typescriptreact', 'vue'],
        {
            provideCompletionItems(document: vscode.TextDocument, position: vscode.Position) {
                // Get the line content up to the cursor position
                const linePrefix = document.lineAt(position).text.substr(0, position.character);
                
                // Regex to capture the variable name and optional property access, followed by a dot and optional partial method name
                // Matches:
                // variable.
                // variable.l
                // variable.log
                const match = linePrefix.match(/([a-zA-Z_$][a-zA-Z0-9_$]*(\.[a-zA-Z_$][a-zA-Z0-9_$]*)*)\.([a-zA-Z0-9_$]*)$/);
                
                if (!match) {
                    return undefined;
                }

                const variableName = match[1];
                const suffix = match[3]; // The part after the dot (e.g. "log")

                // Get configuration for quote style
                const config = vscode.workspace.getConfiguration('dotLog');
                const quote = config.get('quote', "'");

                const completionItem = new vscode.CompletionItem('log', vscode.CompletionItemKind.Method);
                const replacement = `console.log(${quote}${variableName}${quote}, ${variableName})`;
                
                completionItem.detail = replacement;
                completionItem.documentation = new vscode.MarkdownString(`Generates \`${replacement}\``);
                
                // Calculate ranges
                // We want to replace the suffix with the console.log statement
                // And delete the prefix (variable + dot) using additionalTextEdits
                const totalLength = variableName.length + 1 + suffix.length;
                const startPos = position.translate(0, -totalLength);
                const prefixLength = variableName.length + 1;
                const prefixEndPos = startPos.translate(0, prefixLength);
                
                const prefixRange = new vscode.Range(startPos, prefixEndPos);
                const suffixRange = new vscode.Range(prefixEndPos, position);

                completionItem.insertText = replacement;
                completionItem.range = suffixRange;
                completionItem.additionalTextEdits = [
                    vscode.TextEdit.delete(prefixRange)
                ];
                
                return [completionItem];
            }
        },
        '.' // Trigger character
    );

    context.subscriptions.push(provider);
}

export function deactivate() {}
