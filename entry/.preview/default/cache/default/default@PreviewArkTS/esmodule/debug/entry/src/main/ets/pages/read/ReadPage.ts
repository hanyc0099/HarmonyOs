if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ReadPage_Params {
    bookId?: number;
    chapterId?: number;
    chapter?: ChapterDetail | null;
    fontSize?: number;
    showMenu?: boolean;
    showChapterList?: boolean;
    isLoading?: boolean;
    chapters?: ChapterItem[];
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { bookApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { ChapterDetail } from "@normalized:N&&&entry/src/main/ets/api/index&";
interface ChapterItem {
    id: number;
    title: string;
    order_num: number;
}
class ReadPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__bookId = new ObservedPropertySimplePU(0, this, "bookId");
        this.__chapterId = new ObservedPropertySimplePU(0, this, "chapterId");
        this.__chapter = new ObservedPropertyObjectPU(null, this, "chapter");
        this.__fontSize = new ObservedPropertySimplePU(16, this, "fontSize");
        this.__showMenu = new ObservedPropertySimplePU(false, this, "showMenu");
        this.__showChapterList = new ObservedPropertySimplePU(false, this, "showChapterList");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__chapters = new ObservedPropertyObjectPU([], this, "chapters");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ReadPage_Params) {
        if (params.bookId !== undefined) {
            this.bookId = params.bookId;
        }
        if (params.chapterId !== undefined) {
            this.chapterId = params.chapterId;
        }
        if (params.chapter !== undefined) {
            this.chapter = params.chapter;
        }
        if (params.fontSize !== undefined) {
            this.fontSize = params.fontSize;
        }
        if (params.showMenu !== undefined) {
            this.showMenu = params.showMenu;
        }
        if (params.showChapterList !== undefined) {
            this.showChapterList = params.showChapterList;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.chapters !== undefined) {
            this.chapters = params.chapters;
        }
    }
    updateStateVars(params: ReadPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__bookId.purgeDependencyOnElmtId(rmElmtId);
        this.__chapterId.purgeDependencyOnElmtId(rmElmtId);
        this.__chapter.purgeDependencyOnElmtId(rmElmtId);
        this.__fontSize.purgeDependencyOnElmtId(rmElmtId);
        this.__showMenu.purgeDependencyOnElmtId(rmElmtId);
        this.__showChapterList.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__chapters.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__bookId.aboutToBeDeleted();
        this.__chapterId.aboutToBeDeleted();
        this.__chapter.aboutToBeDeleted();
        this.__fontSize.aboutToBeDeleted();
        this.__showMenu.aboutToBeDeleted();
        this.__showChapterList.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__chapters.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __bookId: ObservedPropertySimplePU<number>;
    get bookId() {
        return this.__bookId.get();
    }
    set bookId(newValue: number) {
        this.__bookId.set(newValue);
    }
    private __chapterId: ObservedPropertySimplePU<number>;
    get chapterId() {
        return this.__chapterId.get();
    }
    set chapterId(newValue: number) {
        this.__chapterId.set(newValue);
    }
    private __chapter: ObservedPropertyObjectPU<ChapterDetail | null>;
    get chapter() {
        return this.__chapter.get();
    }
    set chapter(newValue: ChapterDetail | null) {
        this.__chapter.set(newValue);
    }
    private __fontSize: ObservedPropertySimplePU<number>;
    get fontSize() {
        return this.__fontSize.get();
    }
    set fontSize(newValue: number) {
        this.__fontSize.set(newValue);
    }
    private __showMenu: ObservedPropertySimplePU<boolean>;
    get showMenu() {
        return this.__showMenu.get();
    }
    set showMenu(newValue: boolean) {
        this.__showMenu.set(newValue);
    }
    private __showChapterList: ObservedPropertySimplePU<boolean>;
    get showChapterList() {
        return this.__showChapterList.get();
    }
    set showChapterList(newValue: boolean) {
        this.__showChapterList.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __chapters: ObservedPropertyObjectPU<ChapterItem[]>;
    get chapters() {
        return this.__chapters.get();
    }
    set chapters(newValue: ChapterItem[]) {
        this.__chapters.set(newValue);
    }
    aboutToAppear() {
        const params = router.getParams() as Record<string, number>;
        if (params) {
            this.bookId = params.bookId || 0;
            this.chapterId = params.chapterId || 0;
            this.loadChapter();
            this.loadChapters();
        }
    }
    async loadChapters() {
        try {
            const res = await bookApi.getChapters(this.bookId);
            if (res.code === 200 && res.data) {
                const chapterItems: ChapterItem[] = [];
                for (let i = 0; i < res.data.length; i++) {
                    const c = res.data[i];
                    chapterItems.push({
                        id: c.id,
                        title: c.title,
                        order_num: c.order_num
                    });
                }
                this.chapters = chapterItems;
            }
        }
        catch (error) {
            console.error('Load chapters error:', error);
        }
    }
    async loadChapter() {
        if (!this.chapterId)
            return;
        this.isLoading = true;
        try {
            const res = await bookApi.getChapterDetail(this.chapterId);
            if (res.code === 200 && res.data) {
                this.chapter = res.data;
                // 保存阅读进度
                this.saveProgress();
            }
            else {
                promptAction.showToast({ message: '章节加载失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Load chapter error:', error);
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    async saveProgress() {
        try {
            // 计算实际阅读进度百分比
            const progress = this.getProgress();
            await bookApi.saveProgress(this.bookId, this.chapterId, progress);
        }
        catch (error) {
            console.error('Save progress error:', error);
        }
    }
    async prevChapter() {
        const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId);
        if (currentIndex > 0) {
            this.chapterId = this.chapters[currentIndex - 1].id;
            await this.loadChapter();
        }
        else {
            promptAction.showToast({ message: '已经是第一章了', duration: 2000 });
        }
    }
    async nextChapter() {
        const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId);
        if (currentIndex < this.chapters.length - 1) {
            this.chapterId = this.chapters[currentIndex + 1].id;
            await this.loadChapter();
        }
        else {
            promptAction.showToast({ message: '已经是最后一章了', duration: 2000 });
        }
    }
    selectChapter(chapterId: number) {
        this.chapterId = chapterId;
        this.showChapterList = false;
        this.loadChapter();
    }
    getProgress(): number {
        const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId);
        if (this.chapters.length === 0)
            return 0;
        return Math.round((currentIndex + 1) / this.chapters.length * 100);
    }
    ChapterListDrawer(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(118:5)", "entry");
            Column.width('80%');
            Column.height('100%');
            Column.backgroundColor('#FFFFFF');
            Column.position({ x: 0, y: 0 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(119:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 48, bottom: 16 });
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('目录');
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(120:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(123:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#6B7A99');
            Text.onClick(() => { this.showChapterList = false; });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(131:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(132:9)", "entry");
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const c = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(134:13)", "entry");
                    Row.width('100%');
                    Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
                    Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
                    Row.backgroundColor(c.id === this.chapterId ? '#F4F6FA' : '#FFFFFF');
                    Row.onClick(() => this.selectChapter(c.id));
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(`${index + 1}. ${c.title}`);
                    Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(135:15)", "entry");
                    Text.fontSize(14);
                    Text.fontColor(c.id === this.chapterId ? '#1E6FFF' : '#1A1A2E');
                    Text.fontWeight(c.id === this.chapterId ? FontWeight.Bold : FontWeight.Normal);
                    Text.layoutWeight(1);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (c.id === this.chapterId) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('当前');
                                Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(141:17)", "entry");
                                Text.fontSize(11);
                                Text.fontColor('#1E6FFF');
                                Text.backgroundColor('#E8F0FF');
                                Text.padding({ left: 6, right: 6, top: 2, bottom: 2 });
                                Text.borderRadius(4);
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
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, this.chapters, forEachItemGenFunction, undefined, true, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(166:5)", "entry");
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 阅读内容
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(168:7)", "entry");
            // 阅读内容
            Column.width('100%');
            // 阅读内容
            Column.height('100%');
            // 阅读内容
            Column.backgroundColor('#FAFBFF');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(170:9)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(171:11)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.chapter?.title || '加载中...');
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(174:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('☰');
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(178:11)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { this.showChapterList = true; });
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(187:11)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(188:13)", "entry");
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
                        // 正文
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(195:11)", "entry");
                        // 正文
                        Scroll.layoutWeight(1);
                        // 正文
                        Scroll.scrollBar(BarState.Off);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(196:13)", "entry");
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.chapter?.title || '');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(197:15)", "entry");
                        Text.fontSize(18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                        Text.width('100%');
                        Text.padding({ left: 24, right: 24, top: 20, bottom: 16 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.chapter?.content || '暂无内容');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(204:15)", "entry");
                        Text.fontSize(this.fontSize);
                        Text.fontColor('#2C2C3E');
                        Text.lineHeight(this.fontSize * 1.9);
                        Text.width('100%');
                        Text.padding({ left: 24, right: 24, top: 8, bottom: 40 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    // 正文
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 底部进度条
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(217:9)", "entry");
            // 底部进度条
            Column.backgroundColor('#FFFFFF');
            // 底部进度条
            Column.border({ width: { top: 1 }, color: '#F0F3F8' });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(218:11)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, bottom: 6 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.getProgress()}%`);
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(219:13)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(221:13)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`第${this.chapters.findIndex(c => c.id === this.chapterId) + 1}章 / 共${this.chapters.length}章`);
            Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(222:13)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Start });
            Stack.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(227:11)", "entry");
            Stack.width('100%');
            Stack.padding({ left: 16, right: 16, bottom: 12 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(228:13)", "entry");
            Row.width('100%');
            Row.height(3);
            Row.backgroundColor('#E8F0FF');
            Row.borderRadius(2);
        }, Row);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(231:13)", "entry");
            Row.width(this.getProgress() + '%');
            Row.height(3);
            Row.backgroundColor('#1E6FFF');
            Row.borderRadius(2);
        }, Row);
        Row.pop();
        Stack.pop();
        // 底部进度条
        Column.pop();
        // 阅读内容
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 设置菜单
            if (this.showMenu) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(245:9)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor('rgba(0,0,0,0.3)');
                        Column.position({ x: 0, y: 0 });
                        Column.zIndex(10);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(246:11)", "entry");
                        Blank.layoutWeight(1);
                        Blank.onClick(() => { this.showMenu = false; });
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(250:11)", "entry");
                        Column.width('100%');
                        Column.padding(24);
                        Column.backgroundColor('#FFFFFF');
                        Column.borderRadius({ topLeft: 16, topRight: 16 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('阅读设置');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(251:13)", "entry");
                        Text.fontSize(15);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                        Text.margin({ bottom: 20 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(255:13)", "entry");
                        Row.width('100%');
                        Row.margin({ bottom: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('字体大小');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(256:15)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#6B7A99');
                        Text.layoutWeight(1);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(258:15)", "entry");
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('A-');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(259:17)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#1E6FFF');
                        Text.padding(10);
                        Text.onClick(() => { if (this.fontSize > 12)
                            this.fontSize -= 2; });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.fontSize + 'px');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(263:17)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#1A1A2E');
                        Text.width(50);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('A+');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(265:17)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#1E6FFF');
                        Text.padding(10);
                        Text.onClick(() => { if (this.fontSize < 24)
                            this.fontSize += 2; });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(273:13)", "entry");
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('上一章');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(274:15)", "entry");
                        Text.layoutWeight(1);
                        Text.height(44);
                        Text.textAlign(TextAlign.Center);
                        Text.fontSize(14);
                        Text.fontColor('#6B7A99');
                        Text.backgroundColor('#F4F6FA');
                        Text.borderRadius(8);
                        Text.onClick(() => this.prevChapter());
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('下一章');
                        Text.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(279:15)", "entry");
                        Text.layoutWeight(1);
                        Text.height(44);
                        Text.textAlign(TextAlign.Center);
                        Text.fontSize(14);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#1E6FFF');
                        Text.borderRadius(8);
                        Text.margin({ left: 12 });
                        Text.onClick(() => this.nextChapter());
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
                    Column.pop();
                });
            }
            // 目录侧滑
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 目录侧滑
            if (this.showChapterList) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(301:9)", "entry");
                        Column.position({ x: 0, y: 0 });
                        Column.zIndex(20);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(302:11)", "entry");
                        Row.width('100%');
                        Row.height('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/read/ReadPage.ets(303:13)", "entry");
                        Blank.layoutWeight(1);
                        Blank.backgroundColor('rgba(0,0,0,0.5)');
                        Blank.onClick(() => { this.showChapterList = false; });
                    }, Blank);
                    Blank.pop();
                    this.ChapterListDrawer.bind(this)();
                    Row.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ReadPage";
    }
}
registerNamedRoute(() => new ReadPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/read/ReadPage", pageFullPath: "entry/src/main/ets/pages/read/ReadPage", integratedHsp: "false", moduleType: "followWithHap" });
