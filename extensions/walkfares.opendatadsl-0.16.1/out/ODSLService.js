"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ODSLProcess = exports.ODSLCalendarService = exports.ODSLScriptService = exports.ODSLWorkflowService = exports.ODSLActionService = exports.ODSLTransformerService = exports.ODSLTypeService = exports.ODSLTreeItem = exports.ODSLService = exports.registerTreeItemCommands = void 0;
const vscode = require("vscode");
const te = require("./webview/TypeEditor");
function registerTreeItemCommands() {
}
exports.registerTreeItemCommands = registerTreeItemCommands;
class ODSLService extends vscode.TreeItem {
    constructor(label, collapsibleState, parent, service, source, _id) {
        super(label, collapsibleState);
        this.label = label;
        this.collapsibleState = collapsibleState;
        this.parent = parent;
        this.service = service;
        this.source = source;
        this._id = _id;
        this.contextValue = "service:" + label;
    }
    create() {
        if (this.label == "Types")
            te.TypeEditor.create({ name: '' });
    }
    edit() { }
    editUI() { }
    editScript(script, name) {
        var setting = vscode.Uri.parse("untitled:" + vscode.workspace.workspaceFolders[0].uri.path + "/" + name.replace("#", "%23"));
        vscode.workspace.openTextDocument(setting).then((a) => {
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
            vscode.workspace.openTextDocument(setting).then((a) => {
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
exports.ODSLService = ODSLService;
class ODSLTreeItem extends ODSLService {
    constructor(label, service, context, parent) {
        super(label.value, vscode.TreeItemCollapsibleState.Collapsed, parent, service);
        this.label = label;
        this.context = context;
        this.parent = parent;
        this.contextValue = "service:" + service;
    }
}
exports.ODSLTreeItem = ODSLTreeItem;
class ODSLTypeService extends ODSLService {
    constructor(type, source, parent) {
        super(type.name, vscode.TreeItemCollapsibleState.None, parent, "type", null, type.name);
        this.type = type;
        this.source = source;
        this.parent = parent;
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
exports.ODSLTypeService = ODSLTypeService;
class ODSLTransformerService extends ODSLService {
    constructor(transformer, source, parent) {
        super(transformer._id, vscode.TreeItemCollapsibleState.None, parent, "transformer", source, transformer._id);
        this.transformer = transformer;
        this.source = source;
        this.parent = parent;
        this.id = "${transformer:" + source + "/" + transformer._id + "}";
        this.contextValue = "item:transformer";
        this.tooltip = this.transformer.description;
        this.description = this.transformer.description;
    }
    edit() {
        this.editScript(this.transformer.script + "\n\nsave " + this.id, "edit.odsl");
    }
}
exports.ODSLTransformerService = ODSLTransformerService;
class ODSLActionService extends ODSLService {
    constructor(action, source, parent) {
        super(action._id, vscode.TreeItemCollapsibleState.None, parent, "action", source, action._id);
        this.action = action;
        this.source = source;
        this.parent = parent;
        this.id = "${action:" + source + "/\"" + action._id + "\"}";
        this.contextValue = "item:action";
    }
    edit() {
        this.editScript(this.action.script + "\n\nsave " + this.id, "edit.odsl");
    }
}
exports.ODSLActionService = ODSLActionService;
class ODSLWorkflowService extends ODSLService {
    constructor(workflow, source, parent) {
        super(workflow._id, vscode.TreeItemCollapsibleState.None, parent, "workflow", source, workflow._id);
        this.workflow = workflow;
        this.source = source;
        this.parent = parent;
        this.id = "${workflow:" + source + "/\"" + workflow._id + "\"}";
        this.contextValue = "item:workflow";
    }
    edit() {
        this.editScript(this.workflow.script + "\n\nsave " + this.id, "edit.odsl");
    }
}
exports.ODSLWorkflowService = ODSLWorkflowService;
class ODSLScriptService extends ODSLService {
    constructor(script, source, parent) {
        super(script._id, vscode.TreeItemCollapsibleState.None, parent, "script", source, script._id);
        this.script = script;
        this.source = source;
        this.parent = parent;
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
exports.ODSLScriptService = ODSLScriptService;
class ODSLCalendarService extends ODSLService {
    constructor(calendar, source, parent) {
        super(calendar._id, vscode.TreeItemCollapsibleState.None, parent, "script", source, calendar._id);
        this.calendar = calendar;
        this.source = source;
        this.parent = parent;
        this.id = "${calendar:" + calendar._id + "}";
        this.contextValue = "item:script";
        this.tooltip = this.calendar.description;
        this.description = this.calendar.description;
    }
    edit() {
        // this.editScript(this.script.script + "\n\nsave " + this.id);
    }
}
exports.ODSLCalendarService = ODSLCalendarService;
class ODSLProcess extends ODSLService {
    constructor(process, parent) {
        super(process.name, vscode.TreeItemCollapsibleState.None, parent, "process", null, process._id);
        this.process = process;
        this.parent = parent;
        this.id = "${process:" + "\"" + process.name + "\"}";
        this.contextValue = "item:process";
        this.tooltip = this.process.description;
        this.description = this.process.description;
    }
    edit() {
        var script = "process = Process()\n";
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
exports.ODSLProcess = ODSLProcess;
//# sourceMappingURL=ODSLService.js.map