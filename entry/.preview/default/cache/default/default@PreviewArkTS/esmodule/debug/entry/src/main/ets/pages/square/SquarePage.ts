if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SquarePage_Params {
    currentRoute?: string;
    activeTab?: string;
    notes?: Note[];
    posts?: Note[];
    groups?: BookGroup[];
    isLoading?: boolean;
    tabs?: string[];
    tabLabels?: Map<string, string>;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { BottomNav } from "@normalized:N&&&entry/src/main/ets/components/BottomNav&";
import { socialApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Note, BookGroup } from "@normalized:N&&&entry/src/main/ets/api/index&";
class SquarePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/square/SquarePage', this, "currentRoute");
        this.__activeTab = new ObservedPropertySimplePU('note', this, "activeTab");
        this.__notes = new ObservedPropertyObjectPU([], this, "notes");
        this.__posts = new ObservedPropertyObjectPU([], this, "posts");
        this.__groups = new ObservedPropertyObjectPU([], this, "groups");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.tabs = ['note', 'post', 'group'];
        this.tabLabels = new Map([
            ['note', '读书笔记'],
            ['post', '求书帖'],
            ['group', '读书小组']
        ]);
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SquarePage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
        if (params.activeTab !== undefined) {
            this.activeTab = params.activeTab;
        }
        if (params.notes !== undefined) {
            this.notes = params.notes;
        }
        if (params.posts !== undefined) {
            this.posts = params.posts;
        }
        if (params.groups !== undefined) {
            this.groups = params.groups;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
        if (params.tabLabels !== undefined) {
            this.tabLabels = params.tabLabels;
        }
    }
    updateStateVars(params: SquarePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
        this.__activeTab.purgeDependencyOnElmtId(rmElmtId);
        this.__notes.purgeDependencyOnElmtId(rmElmtId);
        this.__posts.purgeDependencyOnElmtId(rmElmtId);
        this.__groups.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        this.__activeTab.aboutToBeDeleted();
        this.__notes.aboutToBeDeleted();
        this.__posts.aboutToBeDeleted();
        this.__groups.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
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
    private __notes: ObservedPropertyObjectPU<Note[]>;
    get notes() {
        return this.__notes.get();
    }
    set notes(newValue: Note[]) {
        this.__notes.set(newValue);
    }
    private __posts: ObservedPropertyObjectPU<Note[]>;
    get posts() {
        return this.__posts.get();
    }
    set posts(newValue: Note[]) {
        this.__posts.set(newValue);
    }
    private __groups: ObservedPropertyObjectPU<BookGroup[]>;
    get groups() {
        return this.__groups.get();
    }
    set groups(newValue: BookGroup[]) {
        this.__groups.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private tabs: string[];
    private tabLabels: Map<string, string>;
    aboutToAppear() {
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        this.loadData();
    }
    onPageShow() {
        this.loadData();
    }
    async loadData() {
        this.isLoading = true;
        try {
            if (this.activeTab === 'note' || this.activeTab === 'post') {
                const res = await socialApi.getNotes(this.activeTab);
                if (res.code === 200 && res.data) {
                    if (this.activeTab === 'note') {
                        this.notes = res.data;
                    }
                    else {
                        this.posts = res.data;
                    }
                }
            }
            else if (this.activeTab === 'group') {
                const res = await socialApi.getGroups();
                if (res.code === 200 && res.data) {
                    this.groups = res.data;
                }
            }
        }
        catch (err) {
            console.error('Load square data error:', err);
            promptAction.showToast({ message: '加载数据失败', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    onTabChange(tab: string) {
        this.activeTab = tab;
        this.loadData();
    }
    formatTime(timeStr: string): string {
        const date = new Date(timeStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        if (hours < 1)
            return '刚刚';
        if (hours < 24)
            return `${hours}小时前`;
        if (days < 7)
            return `${days}天前`;
        return date.toLocaleDateString();
    }
    getAvatarText(nickname: string): string {
        return nickname ? nickname.charAt(0) : '?';
    }
    TabBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(86:5)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tab = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.tabLabels.get(tab) || '');
                    Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(88:9)", "entry");
                    Text.fontSize(14);
                    Text.fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99');
                    Text.fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal);
                    Text.layoutWeight(1);
                    Text.textAlign(TextAlign.Center);
                    Text.padding({ top: 12, bottom: 12 });
                    Text.border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' });
                    Text.onClick(() => this.onTabChange(tab));
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    NoteCard(item: Note, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(106:5)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(12);
            Column.margin({ bottom: 10 });
            Column.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
            Column.onClick(() => {
                router.pushUrl({ url: 'pages/square/NoteDetailPage', params: { noteId: item.id } });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(107:7)", "entry");
            Row.width('100%');
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText(item.user.nickname));
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(108:9)", "entry");
            Text.width(38);
            Text.height(38);
            Text.borderRadius(19);
            Text.backgroundColor('#E8F0FF');
            Text.fontColor('#1E6FFF');
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
            Text.margin({ right: 10 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(113:9)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.user.nickname);
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(114:11)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.book_title) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('读《' + item.book_title + '》');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(117:13)", "entry");
                        Text.fontSize(11);
                        Text.fontColor('#1E6FFF');
                        Text.margin({ top: 2 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatTime(item.created_at));
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(122:9)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.content);
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(127:7)", "entry");
            Text.fontSize(14);
            Text.fontColor('#3A3A4E');
            Text.lineHeight(22);
            Text.margin({ top: 10 });
            Text.maxLines(3);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(132:7)", "entry");
            Row.width('100%');
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('♡ ' + item.like_count);
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(133:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
            Text.margin({ right: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('💬 ' + item.comment_count);
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(135:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(137:9)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('转发');
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(138:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
    }
    GroupCard(item: BookGroup, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(156:5)", "entry");
            Row.width('100%');
            Row.padding(14);
            Row.backgroundColor('#FFFFFF');
            Row.borderRadius(12);
            Row.margin({ bottom: 10 });
            Row.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => {
                router.pushUrl({ url: 'pages/square/GroupDetailPage', params: { groupId: item.id } });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText(item.name));
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(157:7)", "entry");
            Text.width(48);
            Text.height(48);
            Text.borderRadius(12);
            Text.backgroundColor('#E8F0FF');
            Text.fontColor('#1E6FFF');
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
            Text.margin({ right: 14 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(162:7)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(163:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.book_title) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('共读《' + item.book_title + '》');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(166:11)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#1E6FFF');
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.member_count + ' 位成员');
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(169:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(173:7)", "entry");
            Text.fontSize(20);
            Text.fontColor('#C0C8D8');
        }, Text);
        Text.pop();
        Row.pop();
    }
    ContentArea(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(190:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
            Scroll.layoutWeight(1);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(191:7)", "entry");
            Column.padding({ left: 12, right: 12, top: 12, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.activeTab === 'note') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.NotesContent.bind(this)();
                });
            }
            else if (this.activeTab === 'post') {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.PostsContent.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.GroupsContent.bind(this)();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    NotesContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.notes.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(210:7)", "entry");
                        Column.padding({ top: 50 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无内容');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(211:9)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.NoteCard.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.notes, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
    }
    PostsContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.posts.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(226:7)", "entry");
                        Column.padding({ top: 50 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无内容');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(227:9)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.NoteCard.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.posts, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
    }
    GroupsContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.groups.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(242:7)", "entry");
                        Column.padding({ top: 50 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无小组');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(243:9)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.GroupCard.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.groups, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(256:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(257:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 48, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('书荒广场');
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(258:9)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(260:9)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✏️');
            Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(261:9)", "entry");
            Text.fontSize(20);
            Text.onClick(() => { router.pushUrl({ url: 'pages/square/CreateNotePage' }); });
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
                        Column.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(272:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/square/SquarePage.ets(273:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.ContentArea.bind(this)();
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
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/square/SquarePage.ets", line: 283, col: 7 });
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
        return "SquarePage";
    }
}
registerNamedRoute(() => new SquarePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/square/SquarePage", pageFullPath: "entry/src/main/ets/pages/square/SquarePage", integratedHsp: "false", moduleType: "followWithHap" });
