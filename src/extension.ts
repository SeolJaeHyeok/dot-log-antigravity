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

                // If the suffix is not empty and doesn't start with 'l', we might not want to show it?
                // But usually we just let VS Code filter. 
                // However, to be safe, let's just proceed. 
                
                // Get configuration for quote style
                const config = vscode.workspace.getConfiguration('dotLog');
                const quote = config.get('quote', "'");

                const completionItem = new vscode.CompletionItem('log', vscode.CompletionItemKind.Method);
                completionItem.detail = `console.log(${quote}${variableName}${quote}, ${variableName})`;
                completionItem.documentation = new vscode.MarkdownString(`Generates \`console.log(${quote}${variableName}${quote}, ${variableName});\``);
                
                // Calculate the range to replace
                // We need to replace from the start of the variable to the current cursor position.
                // variableName length + 1 (dot) + suffix length
                const totalLength = variableName.length + 1 + suffix.length;
                const startPos = position.translate(0, -totalLength);
                const range = new vscode.Range(startPos, position);

                // Set the replacement text
                completionItem.additionalTextEdits = [
                    vscode.TextEdit.replace(range, `console.log(${quote}${variableName}${quote}, ${variableName})`)
                ];

                // We also set insertText to empty or the same to avoid weird behavior if additionalTextEdits fails,
                // but additionalTextEdits is the robust way to replace a range different from the current word.
                // However, to ensure the completion menu shows up and behaves correctly, we can just rely on additionalTextEdits.
                
                return [completionItem];
            }
        },
        '.' // Trigger character
    );

    context.subscriptions.push(provider);
}

export function deactivate() {}
