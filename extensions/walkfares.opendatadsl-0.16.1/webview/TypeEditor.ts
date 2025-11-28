import * as vscode from 'vscode';
import {LanguageClient} from "vscode-languageclient";


export class TypeEditor {
    public static readonly viewType = "odsl";
    public static currentPanel: TypeEditor | undefined;
    public static client: LanguageClient;
    private readonly _panel: vscode.WebviewPanel;
    public type : any;
    
    private constructor(panel: vscode.WebviewPanel, type: any) {
        this._panel = panel;
        this.type = type;
        this._update();
    }

    private _update() {
        const webview = this._panel.webview;
        this._panel.title = this.type.name;
        webview.html = this.getHtml(webview);
    }

    public static create(type: any) {
		const panel = vscode.window.createWebviewPanel(
			TypeEditor.viewType,
			'Type ',
            vscode.ViewColumn.One,
			{
				// Enable javascript in the webview
				enableScripts: true,

				// And restrict the webview to only loading content from our extension's `media` directory.
				// localResourceRoots: [vscode.Uri.file(path.join(extensionPath, 'media'))]
			}
		);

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
        })
    }

    private getHtml(_webview: vscode.Webview) {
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

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}