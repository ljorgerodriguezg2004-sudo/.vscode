import * as vscode from 'vscode';
import * as te from './webview/TypeEditor';

export function registerTreeItemCommands() {
}


export class ODSLService extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly parent?: ODSLService,
        public readonly service?: string,
        public readonly source?: string,
        public readonly _id?: string
      ) {
        super(label, collapsibleState);        
        this.contextValue = "service:" + label;
      }
      create() {
          if (this.label == "Types")
            te.TypeEditor.create({name:''});
      }
      edit() {}
      editUI() {}
      editScript(script : string, name : string) {
        var setting: vscode.Uri = vscode.Uri.parse("untitled:" + vscode.workspace.workspaceFolders[0].uri.path + "/" + name.replace("#", "%23"));
        vscode.workspace.openTextDocument(setting).then((a: vscode.TextDocument) => {            
            vscode.window.showTextDocument(a, 1, false).then(e => {    
                e.edit(edit => {
                    var firstLine = a.lineAt(0);
                    var lastLine = a.lineAt(a.lineCount - 1);
                    var textRange = new vscode.Range(firstLine.range.start, lastLine.range.end);
                    edit.delete(textRange);
                    edit.insert(new vscode.Position(0, 0), script);                
                });
        });
        }, () => {
            setting = vscode.Uri.parse(vscode.workspace.workspaceFolders[0].uri.path + "/" + name);
            vscode.workspace.openTextDocument(setting).then((a: vscode.TextDocument) => {            
                vscode.window.showTextDocument(a, 1, false).then(e => {    
                    e.edit(edit => {
                        var firstLine = a.lineAt(0);
                        var lastLine = a.lineAt(a.lineCount - 1);
                        var textRange = new vscode.Range(firstLine.range.start, lastLine.range.end);
                        edit.delete(textRange);
                        edit.insert(new vscode.Position(0, 0), script);                
                    });
                });
            });
        });
      }
}

export class ODSLTreeItem extends ODSLService {
    constructor(public readonly label : any, service : any, public readonly context : any, public readonly parent: ODSLService) {
        super(label.value, vscode.TreeItemCollapsibleState.Collapsed, parent, service);
        this.contextValue = "service:" + service;
    }    
}

export class ODSLTypeService extends ODSLService {
    constructor(public readonly type : any, public readonly source : string, public readonly parent: ODSLService) {
        super(type.name, vscode.TreeItemCollapsibleState.None, parent, "type", null, type.name);
        this.id = "${type:" + source + "/" + type.name + "}";
        this.contextValue = "item:type";
        this.tooltip = this.type.description;
        this.description = this.type.description;
    }  
    editUI() {
        te.TypeEditor.create(this.type);
    }
    edit() {
        this.editScript(this.type.script + "\n\nsave " + this.id, "edit.odsl");
    }
}

export class ODSLTransformerService extends ODSLService {
    constructor(public readonly transformer : any, public readonly source : string, public readonly parent: ODSLService) {
        super(transformer._id, vscode.TreeItemCollapsibleState.None, parent, "transformer", source, transformer._id);
        this.id = "${transformer:" + source + "/" + transformer._id + "}";
        this.contextValue = "item:transformer";
        this.tooltip = this.transformer.description;
        this.description = this.transformer.description;
    }    
    edit() {
        this.editScript(this.transformer.script + "\n\nsave " + this.id, "edit.odsl");
    }
}

export class ODSLActionService extends ODSLService {
    constructor(public readonly action : any, public readonly source : string, public readonly parent: ODSLService) {
        super(action._id, vscode.TreeItemCollapsibleState.None, parent, "action", source, action._id);
        this.id = "${action:" + source + "/\"" + action._id + "\"}";
        this.contextValue = "item:action";
    }    
    edit() {
        this.editScript(this.action.script + "\n\nsave " + this.id, "edit.odsl");
    }
}

export class ODSLWorkflowService extends ODSLService {
    constructor(public readonly workflow : any, public readonly source : string, public readonly parent: ODSLService) {
        super(workflow._id, vscode.TreeItemCollapsibleState.None, parent, "workflow", source, workflow._id);
        this.id = "${workflow:" + source + "/\"" + workflow._id + "\"}";
        this.contextValue = "item:workflow";
    }    
    edit() {
        this.editScript(this.workflow.script + "\n\nsave " + this.id, "edit.odsl");
    }
}

export class ODSLScriptService extends ODSLService {
    constructor(public readonly script : any, public readonly source : string, public readonly parent: ODSLService) {
        super(script._id, vscode.TreeItemCollapsibleState.None, parent, "script", source, script._id);
        this.id = "${script:" + source + "/" + script._id + "}";
        this.contextValue = "item:script";
    }    
    edit() {
        if (this.script.category == "html" || this.script.category == "mustache")
            this.editScript(this.script.script, this.script._id + "." + this.script.category);
        else
            this.editScript(this.script.script, this.script._id + ".odsl");
    }
}

export class ODSLCalendarService extends ODSLService {
    constructor(public readonly calendar : any, public readonly source : string, public readonly parent: ODSLService) {
        super(calendar._id, vscode.TreeItemCollapsibleState.None, parent, "script", source, calendar._id);
        this.id = "${calendar:" + calendar._id + "}";
        this.contextValue = "item:script";
        this.tooltip = this.calendar.description;
        this.description = this.calendar.description;
    }    
    edit() {
        // this.editScript(this.script.script + "\n\nsave " + this.id);
    }
}


export class ODSLProcess extends ODSLService {
    constructor(public readonly process : any, public readonly parent: ODSLService) {
        super(process.name, vscode.TreeItemCollapsibleState.None, parent, "process", null, process._id);
        this.id = "${process:" + "\"" + process.name + "\"}";
        this.contextValue = "item:process";
        this.tooltip = this.process.description;
        this.description = this.process.description;
    }    
    edit() {
        var script : string = "process = Process()\n";
        script += "process.service = \"" + this.process.service + "\"\n";
        script += "process.name = \"" + this.process.name + "\"\n";
        script += "process.description = \"" + this.process.description + "\"\n";
        script += "process.enabled = " + this.process.enabled + "\n";
        script += "process.runAs = \"" + this.process.runAs + "\"\n";
        script += "process.cron = \"" + this.process.cron + "\"\n";
        if (this.process.workflow)
            script += "process.workflow = \"" + this.process.workflow + "\"\n";
        else
            script += "process.scriptName = \"" + this.process.scriptName + "\"\n";
        for (var s in this.process.settings) {
            script += "process.addSetting(\"" + s + "\",\"" + this.process.settings[s] + "\")\n";
        }
        script += "process.input = Object()\n";
        if (this.process.input && this.process.input.properties && this.process.input.properties.properties) {
            for (var ele in this.process.input.properties.properties) {
                var value = this.process.input.properties.properties[ele].value;
                if (!value.startsWith("`"))
                    value = "\"" + value + "\"";
                script += "process.input." + ele + " = " + value + "\n";
            }
        }
        script += "\n\nsave ${process:process}";
        this.editScript(script, "edit.odsl");
    }
}