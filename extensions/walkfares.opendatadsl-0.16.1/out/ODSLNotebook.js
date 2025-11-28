"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ODSLNotebookSerializer = void 0;
const util_1 = require("util");
const vscode = require("vscode");
class ODSLNotebookSerializer {
    deserializeNotebook(content, _token) {
        var contents = new util_1.TextDecoder().decode(content);
        let raw;
        try {
            raw = JSON.parse(contents).cells;
        }
        catch (_a) {
            raw = [];
        }
        const cells = raw.map(item => new vscode.NotebookCellData(item.cell_type === 'code'
            ? vscode.NotebookCellKind.Code
            : vscode.NotebookCellKind.Markup, item.source.join('\n'), item.cell_type === 'code' ? 'odsl' : 'markdown'));
        return new vscode.NotebookData(cells);
    }
    serializeNotebook(data, _token) {
        let contents = [];
        for (const cell of data.cells) {
            contents.push({
                cell_type: cell.kind === vscode.NotebookCellKind.Code ? 'code' : 'markdown',
                source: cell.value.split(/\r?\n/g)
            });
        }
        let nb = {
            cells: contents
        };
        return new util_1.TextEncoder().encode(JSON.stringify(nb));
    }
}
exports.ODSLNotebookSerializer = ODSLNotebookSerializer;
//# sourceMappingURL=ODSLNotebook.js.map