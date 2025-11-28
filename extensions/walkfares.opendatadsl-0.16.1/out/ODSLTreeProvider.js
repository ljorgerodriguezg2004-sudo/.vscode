"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ODSLTreeProvider = void 0;
const vscode = require("vscode");
const service = require("./ODSLService");
const te = require("./webview/TypeEditor");
class ODSLTreeProvider {
    constructor(c) {
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
        service.registerTreeItemCommands();
        this.client = c;
        te.TypeEditor.client = c;
        // Close any old open view panels
        vscode.window.registerWebviewPanelSerializer(te.TypeEditor.viewType, {
            deserializeWebviewPanel(webviewPanel, _state) {
                return __awaiter(this, void 0, void 0, function* () {
                    webviewPanel.dispose();
                });
            }
        });
    }
    getTreeItem(element) {
        return element;
    }
    refresh(element) {
        this._onDidChangeTreeData.fire(element);
    }
    getChildren(element) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (element) {
                    if (element instanceof service.ODSLService) {
                        if (element instanceof service.ODSLTreeItem) {
                            if (element.service == "action") {
                                if (element.context == "source") {
                                    var data = yield this.client.sendRequest("ODSL/getActionCategories", element.label);
                                    var st = [];
                                    for (var t in data) {
                                        st.push(new service.ODSLTreeItem(data[t].value, "action", element.label, element));
                                    }
                                    return Promise.resolve(st);
                                }
                                else {
                                    var data = yield this.client.sendRequest("ODSL/getActions", [element.context, element.label]);
                                    var types = [];
                                    for (var t in data) {
                                        types.push(new service.ODSLActionService(data[t], element.context, element));
                                    }
                                    return Promise.resolve(types);
                                }
                            }
                            else if (element.service == "workflow") {
                                if (element.context == "source") {
                                    var data = yield this.client.sendRequest("ODSL/getWorkflowCategories", element.label);
                                    var st = [];
                                    for (var t in data) {
                                        st.push(new service.ODSLTreeItem(data[t].value, "workflow", element.label, element));
                                    }
                                    return Promise.resolve(st);
                                }
                                else {
                                    var data = yield this.client.sendRequest("ODSL/getWorkflows", [element.context, element.label]);
                                    var types = [];
                                    for (var t in data) {
                                        types.push(new service.ODSLWorkflowService(data[t], element.context, element));
                                    }
                                    return Promise.resolve(types);
                                }
                            }
                            else if (element.service == "calendar") {
                                var data = yield this.client.sendRequest("ODSL/getCalendars", element.label);
                                var types = [];
                                for (var t in data) {
                                    types.push(new service.ODSLCalendarService(data[t], element.label, element));
                                }
                                return Promise.resolve(types);
                            }
                            else if (element.service == "type") {
                                var data = yield this.client.sendRequest("ODSL/getTypes", element.label);
                                var types = [];
                                for (var t in data) {
                                    types.push(new service.ODSLTypeService(data[t], element.label, element));
                                }
                                return Promise.resolve(types);
                            }
                            else if (element.service == "transformer") {
                                var data = yield this.client.sendRequest("ODSL/getTransformers", element.label);
                                var types = [];
                                for (var t in data) {
                                    types.push(new service.ODSLTransformerService(data[t], element.label, element));
                                }
                                return Promise.resolve(types);
                            }
                            else if (element.service == "script") {
                                var data = yield this.client.sendRequest("ODSL/getScripts", element.label);
                                var types = [];
                                for (var t in data) {
                                    types.push(new service.ODSLScriptService(data[t], element.label, element));
                                }
                                return Promise.resolve(types);
                            }
                        }
                        else {
                            if (element.label == "Types") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "type", "source", element));
                                st.push(new service.ODSLTreeItem("public", "type", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Transformers") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "transformer", "source", element));
                                st.push(new service.ODSLTreeItem("public", "transformer", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Actions") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "action", "source", element));
                                st.push(new service.ODSLTreeItem("public", "action", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Calendars") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "calendar", "source", element));
                                st.push(new service.ODSLTreeItem("public", "calendar", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Workflows") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "workflow", "source", element));
                                st.push(new service.ODSLTreeItem("public", "workflow", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Scripts") {
                                var st = [];
                                st.push(new service.ODSLTreeItem("private", "script", "source", element));
                                st.push(new service.ODSLTreeItem("public", "script", "source", element));
                                return Promise.resolve(st);
                            }
                            else if (element.label == "Processes") {
                                var data = yield this.client.sendRequest("ODSL/getProcesses");
                                var processes = [];
                                for (var t in data) {
                                    processes.push(new service.ODSLProcess(data[t], element));
                                }
                                return Promise.resolve(processes);
                            }
                        }
                    }
                    return Promise.resolve([]);
                }
                else {
                    var services = [];
                    services.push(new service.ODSLService("Types", vscode.TreeItemCollapsibleState.Collapsed));
                    // services.push(new service.ODSLService("Objects", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Transformers", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Actions", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Workflows", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Processes", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Calendars", vscode.TreeItemCollapsibleState.Collapsed));
                    services.push(new service.ODSLService("Scripts", vscode.TreeItemCollapsibleState.Collapsed));
                    // services.push(new service.ODSLService("Secrets", vscode.TreeItemCollapsibleState.Collapsed));
                    return Promise.resolve(services);
                }
            }
            catch (e) {
                if (e instanceof Error) {
                    console.log(e.message);
                }
                else {
                    console.log(e);
                }
                return Promise.resolve([]);
            }
        });
    }
    copyName(element) {
        vscode.env.clipboard.writeText(element.id);
    }
    edit(element) {
        element.edit();
    }
    editUI(element) {
        element.editUI();
    }
    create(element) {
        element.create();
    }
    delete(element) {
        var svc = element.service;
        if (!svc)
            return;
        var id = element._id;
        var source = element.source;
        vscode.window.showWarningMessage("Are you sure you want to delete " + id + " in service " + svc, "Yes", "No")
            .then((value) => {
            if (value == "Yes") {
                console.log("Deleting " + id + " from service " + svc);
                this.client.sendRequest("ODSL/delete", [svc, source, id])
                    .then((val) => {
                    console.log(val);
                    this.refresh(element.parent);
                });
            }
        });
    }
}
exports.ODSLTreeProvider = ODSLTreeProvider;
//# sourceMappingURL=ODSLTreeProvider.js.map