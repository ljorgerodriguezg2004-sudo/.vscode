import { TextDecoder, TextEncoder } from 'util';
import * as vscode from 'vscode';

interface RawNotebook {
	cells: RawNotebookCell[];
}
  
interface RawNotebookCell {
	source: string[];
	cell_type: 'code' | 'markdown';
}

export class ODSLNotebookSerializer implements vscode.NotebookSerializer {
	deserializeNotebook(content: Uint8Array, _token: vscode.CancellationToken): vscode.NotebookData | Thenable<vscode.NotebookData> {
		var contents = new TextDecoder().decode(content);

		let raw: RawNotebookCell[];
		try {
		  raw = (<RawNotebook>JSON.parse(contents)).cells;
		} catch {
		  raw = [];
		}
	
		const cells = raw.map(
		  item =>
			new vscode.NotebookCellData(
			  item.cell_type === 'code'
				? vscode.NotebookCellKind.Code
				: vscode.NotebookCellKind.Markup,
			  item.source.join('\n'),
			  item.cell_type === 'code' ? 'odsl' : 'markdown'
			)
		);
	
		return new vscode.NotebookData(cells);
	}
	serializeNotebook(data: vscode.NotebookData, _token: vscode.CancellationToken): Uint8Array | Thenable<Uint8Array> {
		let contents: RawNotebookCell[] = [];

		for (const cell of data.cells) {
			contents.push({
				cell_type: cell.kind === vscode.NotebookCellKind.Code ? 'code' : 'markdown',
				source: cell.value.split(/\r?\n/g)
			});
		}
		let nb: RawNotebook = {
			cells: contents
		}		
		return new TextEncoder().encode(JSON.stringify(nb));
	}
	
}