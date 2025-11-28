import * as vscode from 'vscode';
import * as service from './ODSLService';
import * as te from './webview/TypeEditor';
import {LanguageClient} from "vscode-languageclient";

export class ODSLTreeProvider implements vscode.TreeDataProvider<service.ODSLService> {
    client : LanguageClient;
    constructor(c : LanguageClient) {
        service.registerTreeItemCommands();
        this.client = c;
        te.TypeEditor.client = c;

        // Close any old open view panels
        vscode.window.registerWebviewPanelSerializer(te.TypeEditor.viewType, {
            async deserializeWebviewPanel(webviewPanel: vscode.WebviewPanel, _state: any) {
                webviewPanel.dispose();
            }
        });
    }

    getTreeItem(element: service.ODSLService): vscode.TreeItem {
        return element;
    }

    private _onDidChangeTreeData: vscode.EventEmitter<service.ODSLService | undefined> = new vscode.EventEmitter<service.ODSLService | undefined>();
    readonly onDidChangeTreeData: vscode.Event<service.ODSLService | undefined> = this._onDidChangeTreeData.event;

    refresh(element : service.ODSLService): void {
        this._onDidChangeTreeData.fire(element);
    }

    async getChildren(element?: service.ODSLService): Promise<service.ODSLService[]> {
        try {
            if (element) {
                if (element instanceof service.ODSLService) {
                    if (element instanceof service.ODSLTreeItem) {
                        if (element.service == "action") {
                            if (element.context == "source") {
                                var data = await this.client.sendRequest<Array<any>>("ODSL/getActionCategories", element.label);
                                var st : service.ODSLTreeItem[] = [];
                                for (var t in data) {
                                    st.push(new service.ODSLTreeItem(data[t].value, "action", element.label, element));
                                }
                                return Promise.resolve(st);
                            } else {
                                var data = await this.client.sendRequest<Array<any>>("ODSL/getActions", [element.context, element.label]);
                                var types : service.ODSLService[] = [];
                                for (var t in data) {
                                    types.push(new service.ODSLActionService(data[t], element.context, element));
                                }
                                return Promise.resolve(types);    
                            }
                        } else if (element.service == "workflow") {
                            if (element.context == "source") {
                                var data = await this.client.sendRequest<Array<any>>("ODSL/getWorkflowCategories", element.label);
                                var st : service.ODSLTreeItem[] = [];
                                for (var t in data) {
                                    st.push(new service.ODSLTreeItem(data[t].value, "workflow", element.label, element));
                                }
                                return Promise.resolve(st);
                            } else {
                                var data = await this.client.sendRequest<Array<any>>("ODSL/getWorkflows", [element.context, element.label]);
                                var types : service.ODSLService[] = [];
                                for (var t in data) {
                                    types.push(new service.ODSLWorkflowService(data[t], element.context, element));
                                }
                                return Promise.resolve(types);    
                            }
                        } else if (element.service == "calendar") {
                            var data = await this.client.sendRequest<Array<any>>("ODSL/getCalendars", element.label);
                            var types : service.ODSLService[] = [];
                            for (var t in data) {
                                types.push(new service.ODSLCalendarService(data[t], element.label, element));
                            }
                            return Promise.resolve(types);    
                        } else if (element.service == "type") {
                            var data = await this.client.sendRequest<Array<any>>("ODSL/getTypes", element.label);
                            var types : service.ODSLService[] = [];
                            for (var t in data) {
                                types.push(new service.ODSLTypeService(data[t], element.label, element));
                            }
                            return Promise.resolve(types);    
                        } else if (element.service == "transformer") {
                            var data = await this.client.sendRequest<Array<any>>("ODSL/getTransformers", element.label);
                            var types : service.ODSLService[] = [];
                            for (var t in data) {
                                types.push(new service.ODSLTransformerService(data[t], element.label, element));
                            }
                            return Promise.resolve(types);    
                        } else if (element.service == "script") {
                            var data = await this.client.sendRequest<Array<any>>("ODSL/getScripts", element.label);
                            var types : service.ODSLService[] = [];
                            for (var t in data) {
                                types.push(new service.ODSLScriptService(data[t], element.label, element));
                            }
                            return Promise.resolve(types);    
                        }    
                    } else {
                        if (element.label == "Types") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "type", "source", element));
                            st.push(new service.ODSLTreeItem("public", "type", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Transformers") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "transformer", "source", element));
                            st.push(new service.ODSLTreeItem("public", "transformer", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Actions") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "action", "source", element));
                            st.push(new service.ODSLTreeItem("public", "action", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Calendars") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "calendar", "source", element));
                            st.push(new service.ODSLTreeItem("public", "calendar", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Workflows") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "workflow", "source", element));
                            st.push(new service.ODSLTreeItem("public", "workflow", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Scripts") {
                            var st : service.ODSLTreeItem[] = [];
                            st.push(new service.ODSLTreeItem("private", "script", "source", element));
                            st.push(new service.ODSLTreeItem("public", "script", "source", element));
                            return Promise.resolve(st);
                        } else if (element.label == "Processes") {
                            var data = await this.client.sendRequest<Array<any>>("ODSL/getProcesses");
                            var processes : service.ODSLProcess[] = [];
                            for (var t in data) {
                                processes.push(new service.ODSLProcess(data[t], element));
                            }
                            return Promise.resolve(processes);
                        }
                    }
                }  
                return Promise.resolve([]);
            } else {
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
        } catch (e) {
            if (e instanceof Error) {
                console.log(e.message);
            } else {
                console.log(e);
            }
            return Promise.resolve([]);
        }
    }

    copyName(element : service.ODSLService) {
        vscode.env.clipboard.writeText(element.id);
    }
    edit(element : service.ODSLService) {
        element.edit();
    }
    editUI(element : service.ODSLService) {
        element.editUI();
    }
    create(element : service.ODSLService) {
        element.create();
    }
    delete(element : service.ODSLService) {
        var svc = element.service;
        if (!svc)
            return;
        var id = element._id;
        var source = element.source;
        vscode.window.showWarningMessage("Are you sure you want to delete " + id + " in service " + svc, "Yes", "No")
        .then((value: string) => {
            if (value == "Yes") {
                console.log("Deleting " + id + " from service " + svc);
                this.client.sendRequest<string>("ODSL/delete", [svc, source, id])
                    .then((val: string) => {
                        console.log(val);
                        this.refresh(element.parent);
                    });
            }
        });
    }

    

}