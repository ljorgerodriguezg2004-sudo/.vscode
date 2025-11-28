"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeEditor = void 0;
const vscode = require("vscode");
class TypeEditor {
    constructor(panel, type) {
        this._panel = panel;
        this.type = type;
        this._update();
    }
    _update() {
        const webview = this._panel.webview;
        this._panel.title = this.type.name;
        webview.html = this.getHtml(webview);
    }
    static create(type) {
        const panel = vscode.window.createWebviewPanel(TypeEditor.viewType, 'Type ', vscode.ViewColumn.One, {
            // Enable javascript in the webview
            enableScripts: true,
        });
        TypeEditor.currentPanel = new TypeEditor(panel, type);
        panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'alert':
                    vscode.window.showErrorMessage(message.text);
                    return;
                case 'update':
                    var json = message.text;
                    this.client.sendRequest("ODSL/updateType", json);
                    return;
            }
        });
    }
    getHtml(_webview) {
        // Use a nonce to whitelist which scripts can be run
        const nonce = getNonce();
        console.log(nonce);
        return `<!DOCTYPE html>
        <html>
        <body>
        
        <h1>Type Editor</h1>
                
        Type Name<input id="type-name" value=${this.type.name} />
        <p><button onclick="myFunction()">Submit</button></p>
        
        <p id="error"></p>

        <script>
        var vscode = acquireVsCodeApi();
        function myFunction() {
            try {
                var type = {
                    _type: 'Type',
                    _name : document.getElementById("type-name").value
                };
                vscode.postMessage({
                    command: 'update',
                    text: JSON.stringify(type)
                });
            } catch (err) {
                document.getElementById("error").innerHTML = err.message;
            }
        }
        </script>
        
        </body>
        </html>`;
    }
}
exports.TypeEditor = TypeEditor;
TypeEditor.viewType = "odsl";
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
//# sourceMappingURL=TypeEditor.js.map