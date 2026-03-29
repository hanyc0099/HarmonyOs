if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ReportPage_Params {
    reports?: ReportItem[];
    isLoading?: boolean;
}
import router from "@ohos:router";
class ReportPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__reports = new ObservedPropertyObjectPU([], this, "reports");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ReportPage_Params) {
        if (params.reports !== undefined) {
            this.reports = params.reports;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: ReportPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__reports.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__reports.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __reports: ObservedPropertyObjectPU<ReportItem[]>;
    get reports() {
        return this.__reports.get();
    }
    set reports(newValue: ReportItem[]) {
        this.__reports.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    aboutToAppear() {
        this.loadReports();
    }
    async loadReports() {
        this.isLoading = true;
        try {
            // TODO: 调用获取举报记录API
            // 模拟数据
            this.reports = [
                { id: 1, type: '内容违规', content: '笔记内容涉及不当言论', status: 'pending', time: '2024-01-15' },
                { id: 2, type: '侵权投诉', content: '未经授权转载', status: 'resolved', time: '2024-01-10' },
            ];
        }
        catch (error) {
            console.error('Load reports error:', error);
        }
        finally {
            this.isLoading = false;
        }
    }
    getStatusText(status: string): string {
        const statusMap: Map<string, string> = new Map([
            ['pending', '处理中'],
            ['resolved', '已处理'],
            ['rejected', '已驳回']
        ]);
        return statusMap.get(status) || status;
    }
    getStatusColor(status: string): string {
        const colorMap: Map<string, string> = new Map([
            ['pending', '#F39C12'],
            ['resolved', '#27AE60'],
            ['rejected', '#E74C3C']
        ]);
        return colorMap.get(status) || '#A0ABBE';
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(49:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(51:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(52:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('举报记录');
            Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(55:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(58:9)", "entry");
            Blank.width(52);
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(64:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(65:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.reports.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(71:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无举报记录');
                        Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(72:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(78:9)", "entry");
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(79:11)", "entry");
                        Column.padding(16);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(81:15)", "entry");
                                Column.width('100%');
                                Column.padding(16);
                                Column.backgroundColor('#FFFFFF');
                                Column.borderRadius(12);
                                Column.margin({ bottom: 12 });
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(82:17)", "entry");
                                Row.width('100%');
                                Row.margin({ bottom: 8 });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.type);
                                Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(83:19)", "entry");
                                Text.fontSize(15);
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor('#1A1A2E');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(this.getStatusText(item.status));
                                Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(86:19)", "entry");
                                Text.fontSize(12);
                                Text.fontColor(this.getStatusColor(item.status));
                                Text.padding({ left: 8, right: 8, top: 2, bottom: 2 });
                                Text.backgroundColor('#F4F6FA');
                                Text.borderRadius(4);
                            }, Text);
                            Text.pop();
                            Row.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.content);
                                Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(95:17)", "entry");
                                Text.fontSize(13);
                                Text.fontColor('#6B7A99');
                                Text.margin({ bottom: 8 });
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.time);
                                Text.debugLine("entry/src/main/ets/pages/profile/ReportPage.ets(99:17)", "entry");
                                Text.fontSize(11);
                                Text.fontColor('#A0ABBE');
                            }, Text);
                            Text.pop();
                            Column.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.reports, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ReportPage";
    }
}
interface ReportItem {
    id: number;
    type: string;
    content: string;
    status: string;
    time: string;
}
registerNamedRoute(() => new ReportPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/ReportPage", pageFullPath: "entry/src/main/ets/pages/profile/ReportPage", integratedHsp: "false", moduleType: "followWithHap" });
