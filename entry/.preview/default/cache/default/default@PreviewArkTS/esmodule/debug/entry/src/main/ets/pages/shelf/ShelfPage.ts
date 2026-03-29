if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ShelfPage_Params {
    currentRoute?: string;
    activeTab?: string;
    books?: ShelfBook[];
    isLoading?: boolean;
    readingCount?: number;
    finishedCount?: number;
    tabs?: string[];
    tabLabels?: Map<string, string>;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { BottomNav } from "@normalized:N&&&entry/src/main/ets/components/BottomNav&";
import { bookApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { ShelfBook } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
class ShelfPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/shelf/ShelfPage', this, "currentRoute");
        this.__activeTab = new ObservedPropertySimplePU('reading', this, "activeTab");
        this.__books = new ObservedPropertyObjectPU([], this, "books");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__readingCount = new ObservedPropertySimplePU(0, this, "readingCount");
        this.__finishedCount = new ObservedPropertySimplePU(0, this, "finishedCount");
        this.tabs = ['reading', 'finished'];
        this.tabLabels = new Map([
            ['reading', '在读'],
            ['finished', '已读']
        ]);
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ShelfPage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
        if (params.activeTab !== undefined) {
            this.activeTab = params.activeTab;
        }
        if (params.books !== undefined) {
            this.books = params.books;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.readingCount !== undefined) {
            this.readingCount = params.readingCount;
        }
        if (params.finishedCount !== undefined) {
            this.finishedCount = params.finishedCount;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
        if (params.tabLabels !== undefined) {
            this.tabLabels = params.tabLabels;
        }
    }
    updateStateVars(params: ShelfPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
        this.__activeTab.purgeDependencyOnElmtId(rmElmtId);
        this.__books.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__readingCount.purgeDependencyOnElmtId(rmElmtId);
        this.__finishedCount.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        this.__activeTab.aboutToBeDeleted();
        this.__books.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__readingCount.aboutToBeDeleted();
        this.__finishedCount.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentRoute: ObservedPropertySimplePU<string>;
    get currentRoute() {
        return this.__currentRoute.get();
    }
    set currentRoute(newValue: string) {
        this.__currentRoute.set(newValue);
    }
    private __activeTab: ObservedPropertySimplePU<string>;
    get activeTab() {
        return this.__activeTab.get();
    }
    set activeTab(newValue: string) {
        this.__activeTab.set(newValue);
    }
    private __books: ObservedPropertyObjectPU<ShelfBook[]>;
    get books() {
        return this.__books.get();
    }
    set books(newValue: ShelfBook[]) {
        this.__books.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __readingCount: ObservedPropertySimplePU<number>;
    get readingCount() {
        return this.__readingCount.get();
    }
    set readingCount(newValue: number) {
        this.__readingCount.set(newValue);
    }
    private __finishedCount: ObservedPropertySimplePU<number>;
    get finishedCount() {
        return this.__finishedCount.get();
    }
    set finishedCount(newValue: number) {
        this.__finishedCount.set(newValue);
    }
    private tabs: string[];
    private tabLabels: Map<string, string>;
    aboutToAppear() {
        // 检查登录状态
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            // 未登录，跳转到登录页
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        this.loadShelf();
    }
    // 页面显示时刷新数据（从其他页面返回时）
    onPageShow() {
        this.loadShelf();
    }
    async loadShelf() {
        this.isLoading = true;
        try {
            // 加载当前标签的书籍
            const res = await bookApi.getShelf(this.activeTab);
            if (res.code === 200 && res.data) {
                this.books = res.data;
            }
            else {
                this.books = [];
                // 如果返回401，说明未登录
                if (res.code === 401) {
                    promptAction.showToast({ message: '请先登录', duration: 2000 });
                    router.replaceUrl({ url: 'pages/LoginPage' });
                    return;
                }
            }
            // 同时加载两个状态的数量用于标签显示
            const readingRes = await bookApi.getShelf('reading');
            const finishedRes = await bookApi.getShelf('finished');
            this.readingCount = readingRes.code === 200 && readingRes.data ? readingRes.data.length : 0;
            this.finishedCount = finishedRes.code === 200 && finishedRes.data ? finishedRes.data.length : 0;
        }
        catch (error) {
            console.error('Load shelf error:', error);
            this.books = [];
        }
        finally {
            this.isLoading = false;
        }
    }
    onTabChange(tab: string) {
        this.activeTab = tab;
        this.loadShelf();
    }
    getTabCount(tab: string): number {
        if (tab === 'reading') {
            return this.readingCount;
        }
        else if (tab === 'finished') {
            return this.finishedCount;
        }
        return 0;
    }
    TabBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(85:5)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tab = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(87:9)", "entry");
                    Column.layoutWeight(1);
                    Column.padding({ top: 12, bottom: 12 });
                    Column.alignItems(HorizontalAlign.Center);
                    Column.border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' });
                    Column.onClick(() => this.onTabChange(tab));
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.tabLabels.get(tab) || '');
                    Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(88:11)", "entry");
                    Text.fontSize(15);
                    Text.fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99');
                    Text.fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.getTabCount(tab).toString());
                    Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(92:11)", "entry");
                    Text.fontSize(11);
                    Text.fontColor(this.activeTab === tab ? '#1E6FFF' : '#A0ABBE');
                    Text.margin({ top: 2 });
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    BookItem(item: ShelfBook, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(111:5)", "entry");
            Row.width('100%');
            Row.padding(16);
            Row.backgroundColor('#FFFFFF');
            Row.borderRadius(12);
            Row.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(112:7)", "entry");
            Stack.margin({ right: 14 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.cover) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(item.cover));
                        Image.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(114:11)", "entry");
                        Image.width(60);
                        Image.height(80);
                        Image.borderRadius(6);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(119:11)", "entry");
                        Column.width(60);
                        Column.height(80);
                        Column.borderRadius(6);
                        Column.backgroundColor('#D0E4FF');
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.title ? item.title.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(123:11)", "entry");
                        Text.fontSize(22);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1E6FFF');
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(129:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title || '未知书籍');
            Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(130:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create((item.author_name || '未知作者') + ' · ' + (item.category || '其他'));
            Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(132:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.shelf_status === 'reading') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(136:11)", "entry");
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(137:13)", "entry");
                        Row.width('100%');
                        Row.margin({ top: 8, bottom: 4 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('已读 ' + Math.round(item.progress || 0) + '%');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(138:15)", "entry");
                        Text.fontSize(11);
                        Text.fontColor('#6B7A99');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(140:15)", "entry");
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('上次：' + (item.last_read || '未知'));
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(141:15)", "entry");
                        Text.fontSize(11);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create({ alignContent: Alignment.Start });
                        Stack.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(146:13)", "entry");
                        Stack.width('100%');
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(147:15)", "entry");
                        Row.width('100%');
                        Row.height(4);
                        Row.backgroundColor('#E8F0FF');
                        Row.borderRadius(2);
                    }, Row);
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(150:15)", "entry");
                        Row.width((item.progress || 0) + '%');
                        Row.height(4);
                        Row.backgroundColor('#1E6FFF');
                        Row.borderRadius(2);
                    }, Row);
                    Row.pop();
                    Stack.pop();
                    Column.pop();
                });
            }
            else if (item.shelf_status === 'finished') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('已读完 · ' + (item.last_read || '未知'));
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(157:11)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#27AE60');
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.shelf_status === 'reading') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('继续读');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(165:9)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#1E6FFF');
                        Text.padding({ left: 14, right: 14, top: 6, bottom: 6 });
                        Text.borderRadius(20);
                        Text.onClick(() => {
                            router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: item.book_id } });
                        });
                    }, Text);
                    Text.pop();
                });
            }
            else if (item.shelf_status === 'finished') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 已读状态也可以点击重读
                        Text.create('重读');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(175:9)", "entry");
                        // 已读状态也可以点击重读
                        Text.fontSize(13);
                        // 已读状态也可以点击重读
                        Text.fontColor('#27AE60');
                        // 已读状态也可以点击重读
                        Text.border({ width: 1, color: '#27AE60' });
                        // 已读状态也可以点击重读
                        Text.padding({ left: 14, right: 14, top: 6, bottom: 6 });
                        // 已读状态也可以点击重读
                        Text.borderRadius(20);
                        // 已读状态也可以点击重读
                        Text.onClick(() => {
                            router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: item.book_id } });
                        });
                    }, Text);
                    // 已读状态也可以点击重读
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(194:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(195:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 16, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我的书架');
            Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(196:9)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        Row.pop();
        this.TabBar.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(206:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(207:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.books.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(214:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无书籍');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(215:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('去首页发现好书吧');
                        Text.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(218:11)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#A0ABBE');
                        Text.margin({ top: 8 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        List.create({ space: 10 });
                        List.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(226:9)", "entry");
                        List.padding({ left: 12, right: 12, top: 8, bottom: 12 });
                        List.scrollBar(BarState.Off);
                        List.backgroundColor('#F4F6FA');
                        List.layoutWeight(1);
                    }, List);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            {
                                const itemCreation = (elmtId, isInitialRender) => {
                                    ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                                    ListItem.create(deepRenderFunction, true);
                                    if (!isInitialRender) {
                                        ListItem.pop();
                                    }
                                    ViewStackProcessor.StopGetAccessRecording();
                                };
                                const itemCreation2 = (elmtId, isInitialRender) => {
                                    ListItem.create(deepRenderFunction, true);
                                    ListItem.debugLine("entry/src/main/ets/pages/shelf/ShelfPage.ets(228:13)", "entry");
                                };
                                const deepRenderFunction = (elmtId, isInitialRender) => {
                                    itemCreation(elmtId, isInitialRender);
                                    this.BookItem.bind(this)(item);
                                    ListItem.pop();
                                };
                                this.observeComponentCreation2(itemCreation2, ListItem);
                                ListItem.pop();
                            }
                        };
                        this.forEachUpdateFunction(elmtId, this.books, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    List.pop();
                });
            }
        }, If);
        If.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new BottomNav(this, {
                        currentRoute: this.currentRoute,
                        onTabChange: (route: string) => {
                            this.currentRoute = route;
                            router.replaceUrl({ url: route });
                        }
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/shelf/ShelfPage.ets", line: 239, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            currentRoute: this.currentRoute,
                            onTabChange: (route: string) => {
                                this.currentRoute = route;
                                router.replaceUrl({ url: route });
                            }
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        currentRoute: this.currentRoute
                    });
                }
            }, { name: "BottomNav" });
        }
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ShelfPage";
    }
}
registerNamedRoute(() => new ShelfPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/shelf/ShelfPage", pageFullPath: "entry/src/main/ets/pages/shelf/ShelfPage", integratedHsp: "false", moduleType: "followWithHap" });
