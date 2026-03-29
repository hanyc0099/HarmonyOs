if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BookDetailPage_Params {
    bookId?: number;
    book?: Book | null;
    chapters?: Chapter[];
    notes?: Note[];
    isLoading?: boolean;
    isInShelf?: boolean;
    activeTab?: string;
    isReviewDialogOpen?: boolean;
    reviewContent?: string;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { bookApi, socialApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Book, Chapter, Note } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
class BookDetailPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__bookId = new ObservedPropertySimplePU(0, this, "bookId");
        this.__book = new ObservedPropertyObjectPU(null, this, "book");
        this.__chapters = new ObservedPropertyObjectPU([], this, "chapters");
        this.__notes = new ObservedPropertyObjectPU([], this, "notes");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__isInShelf = new ObservedPropertySimplePU(false, this, "isInShelf");
        this.__activeTab = new ObservedPropertySimplePU('info' // info, chapters, notes
        , this, "activeTab");
        this.__isReviewDialogOpen = new ObservedPropertySimplePU(false, this, "isReviewDialogOpen");
        this.__reviewContent = new ObservedPropertySimplePU('', this, "reviewContent");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BookDetailPage_Params) {
        if (params.bookId !== undefined) {
            this.bookId = params.bookId;
        }
        if (params.book !== undefined) {
            this.book = params.book;
        }
        if (params.chapters !== undefined) {
            this.chapters = params.chapters;
        }
        if (params.notes !== undefined) {
            this.notes = params.notes;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.isInShelf !== undefined) {
            this.isInShelf = params.isInShelf;
        }
        if (params.activeTab !== undefined) {
            this.activeTab = params.activeTab;
        }
        if (params.isReviewDialogOpen !== undefined) {
            this.isReviewDialogOpen = params.isReviewDialogOpen;
        }
        if (params.reviewContent !== undefined) {
            this.reviewContent = params.reviewContent;
        }
    }
    updateStateVars(params: BookDetailPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__bookId.purgeDependencyOnElmtId(rmElmtId);
        this.__book.purgeDependencyOnElmtId(rmElmtId);
        this.__chapters.purgeDependencyOnElmtId(rmElmtId);
        this.__notes.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__isInShelf.purgeDependencyOnElmtId(rmElmtId);
        this.__activeTab.purgeDependencyOnElmtId(rmElmtId);
        this.__isReviewDialogOpen.purgeDependencyOnElmtId(rmElmtId);
        this.__reviewContent.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__bookId.aboutToBeDeleted();
        this.__book.aboutToBeDeleted();
        this.__chapters.aboutToBeDeleted();
        this.__notes.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__isInShelf.aboutToBeDeleted();
        this.__activeTab.aboutToBeDeleted();
        this.__isReviewDialogOpen.aboutToBeDeleted();
        this.__reviewContent.aboutToBeDeleted();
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
    private __book: ObservedPropertyObjectPU<Book | null>;
    get book() {
        return this.__book.get();
    }
    set book(newValue: Book | null) {
        this.__book.set(newValue);
    }
    private __chapters: ObservedPropertyObjectPU<Chapter[]>;
    get chapters() {
        return this.__chapters.get();
    }
    set chapters(newValue: Chapter[]) {
        this.__chapters.set(newValue);
    }
    private __notes: ObservedPropertyObjectPU<Note[]>;
    get notes() {
        return this.__notes.get();
    }
    set notes(newValue: Note[]) {
        this.__notes.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __isInShelf: ObservedPropertySimplePU<boolean>;
    get isInShelf() {
        return this.__isInShelf.get();
    }
    set isInShelf(newValue: boolean) {
        this.__isInShelf.set(newValue);
    }
    private __activeTab: ObservedPropertySimplePU<string>; // info, chapters, notes
    get activeTab() {
        return this.__activeTab.get();
    }
    set activeTab(newValue: string) {
        this.__activeTab.set(newValue);
    }
    aboutToAppear() {
        // 获取参数
        const params = router.getParams() as Record<string, number>;
        if (params && params.bookId) {
            this.bookId = params.bookId;
            this.loadBookDetail();
        }
    }
    async loadBookDetail() {
        this.isLoading = true;
        try {
            // 加载书籍详情
            const bookRes = await bookApi.getBookDetail(this.bookId);
            if (bookRes.code === 200 && bookRes.data) {
                this.book = bookRes.data;
            }
            // 加载章节列表
            const chaptersRes = await bookApi.getChapters(this.bookId);
            if (chaptersRes.code === 200 && chaptersRes.data) {
                this.chapters = chaptersRes.data;
            }
            // 加载本书的书评
            const reviewsRes = await socialApi.getBookReviews(this.bookId);
            if (reviewsRes.code === 200 && reviewsRes.data) {
                this.notes = reviewsRes.data;
            }
        }
        catch (error) {
            console.error('Load book detail error:', error);
            promptAction.showToast({ message: '加载失败', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    async addToShelf() {
        // 加入书架时默认设为'reading'状态，这样在书架的"在读"标签下能看到
        const res = await bookApi.addToShelf(this.bookId, 'reading');
        if (res.code === 200) {
            this.isInShelf = true;
            promptAction.showToast({ message: '已加入书架', duration: 2000 });
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
    }
    getCategoryColor(category: string): string {
        const colors: Map<string, string> = new Map([
            ['科幻', '#1E6FFF'],
            ['玄幻', '#9B59B6'],
            ['历史', '#E67E22'],
            ['现实', '#27AE60'],
            ['言情', '#E74C3C'],
        ]);
        return colors.get(category) || '#6B7A99';
    }
    TabBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(79:5)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.TabItem.bind(this)('详情', 'info');
        this.TabItem.bind(this)('目录', 'chapters');
        this.TabItem.bind(this)('书评', 'notes');
        Row.pop();
    }
    TabItem(label: string, tab: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(91:5)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99');
            Text.fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.padding({ top: 12, bottom: 12 });
            Text.border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' });
            Text.onClick(() => { this.activeTab = tab; });
        }, Text);
        Text.pop();
    }
    LatestChapterText(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.chapters.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.chapters[this.chapters.length - 1].title);
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(105:7)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#1A1A2E');
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无章节');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(108:7)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
    }
    InfoTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(115:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(116:7)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
            Column.justifyContent(FlexAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 书籍基本信息
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(118:9)", "entry");
            // 书籍基本信息
            Row.width('100%');
            // 书籍基本信息
            Row.padding(16);
            // 书籍基本信息
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(119:11)", "entry");
            Stack.margin({ right: 16 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.book?.cover) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(this.book.cover));
                        Image.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(121:15)", "entry");
                        Image.width(100);
                        Image.height(140);
                        Image.borderRadius(8);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(126:15)", "entry");
                        Column.width(100);
                        Column.height(140);
                        Column.borderRadius(8);
                        Column.backgroundColor('#D0E4FF');
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.book?.title ? this.book.title.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(130:15)", "entry");
                        Text.fontSize(36);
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
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(136:11)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.book?.title || '未知书名');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(137:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.book?.author?.nickname || '未知作者');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(140:13)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(143:13)", "entry");
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.book?.category || '其他');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(144:15)", "entry");
            Text.fontSize(12);
            Text.fontColor('#FFFFFF');
            Text.backgroundColor(this.getCategoryColor(this.book?.category || ''));
            Text.padding({ left: 8, right: 8, top: 2, bottom: 2 });
            Text.borderRadius(4);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(152:13)", "entry");
            Row.margin({ top: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('★ ' + (this.book?.read_count ? (this.book.read_count / 10000).toFixed(1) + '万' : '0') + '人读过');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(153:15)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
        // 书籍基本信息
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 简介
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(166:9)", "entry");
            // 简介
            Column.width('100%');
            // 简介
            Column.padding(16);
            // 简介
            Column.backgroundColor('#FFFFFF');
            // 简介
            Column.margin({ top: 8 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('简介');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(167:11)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.book?.description || '暂无简介');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(170:11)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.lineHeight(22);
        }, Text);
        Text.pop();
        // 简介
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 最新章节
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(179:9)", "entry");
            // 最新章节
            Column.width('100%');
            // 最新章节
            Column.padding(16);
            // 最新章节
            Column.backgroundColor('#FFFFFF');
            // 最新章节
            Column.margin({ top: 8 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(180:11)", "entry");
            Row.margin({ bottom: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('最新章节');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(181:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('查看全部');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(184:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#1E6FFF');
            Text.onClick(() => { this.activeTab = 'chapters'; });
        }, Text);
        Text.pop();
        Row.pop();
        this.LatestChapterText.bind(this)();
        // 最新章节
        Column.pop();
        Column.pop();
        Scroll.pop();
    }
    ChaptersTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(207:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(208:7)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.chapters.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(210:11)", "entry");
                        Column.width('100%');
                        Column.padding({ top: 50 });
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无章节');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(211:13)", "entry");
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
                        const forEachItemGenFunction = (_item, index: number) => {
                            const chapter = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(219:13)", "entry");
                                Row.width('100%');
                                Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
                                Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
                                Row.backgroundColor('#FFFFFF');
                                Row.onClick(() => {
                                    router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: this.bookId, chapterId: chapter.id } });
                                });
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(`第${index + 1}章 ${chapter.title}`);
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(220:15)", "entry");
                                Text.fontSize(14);
                                Text.fontColor('#1A1A2E');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('›');
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(222:15)", "entry");
                                Text.fontSize(18);
                                Text.fontColor('#C0C8D8');
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.chapters, forEachItemGenFunction, undefined, true, false);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    private __isReviewDialogOpen: ObservedPropertySimplePU<boolean>;
    get isReviewDialogOpen() {
        return this.__isReviewDialogOpen.get();
    }
    set isReviewDialogOpen(newValue: boolean) {
        this.__isReviewDialogOpen.set(newValue);
    }
    private __reviewContent: ObservedPropertySimplePU<string>;
    get reviewContent() {
        return this.__reviewContent.get();
    }
    set reviewContent(newValue: string) {
        this.__reviewContent.set(newValue);
    }
    async submitReview() {
        if (!this.reviewContent.trim()) {
            promptAction.showToast({ message: '请输入书评内容', duration: 2000 });
            return;
        }
        const res = await socialApi.createReview(this.reviewContent, this.bookId);
        if (res.code === 200) {
            promptAction.showToast({ message: '书评发布成功', duration: 2000 });
            this.isReviewDialogOpen = false;
            this.reviewContent = '';
            // 刷新书评列表
            const reviewsRes = await socialApi.getBookReviews(this.bookId);
            if (reviewsRes.code === 200 && reviewsRes.data) {
                this.notes = reviewsRes.data;
            }
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
        else {
            promptAction.showToast({ message: res.message || '发布失败', duration: 2000 });
        }
    }
    NotesTab(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(270:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(271:7)", "entry");
            Column.width('100%');
            Column.padding({ top: 8 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 写书评按钮
            Button.createWithLabel('写书评');
            Button.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(273:9)", "entry");
            // 写书评按钮
            Button.fontSize(14);
            // 写书评按钮
            Button.fontColor('#1E6FFF');
            // 写书评按钮
            Button.backgroundColor('#E8F0FF');
            // 写书评按钮
            Button.borderRadius(16);
            // 写书评按钮
            Button.padding({ left: 20, right: 20, top: 6, bottom: 6 });
            // 写书评按钮
            Button.margin({ top: 12, bottom: 12 });
            // 写书评按钮
            Button.onClick(() => {
                this.isReviewDialogOpen = true;
            });
        }, Button);
        // 写书评按钮
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.notes.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(285:11)", "entry");
                        Column.width('100%');
                        Column.padding({ top: 50 });
                        Column.alignItems(HorizontalAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无书评');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(286:13)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('来发表第一条书评吧');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(288:13)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#A0ABBE');
                        Text.margin({ top: 8 });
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
                            const note = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Column.create();
                                Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(297:13)", "entry");
                                Column.width('100%');
                                Column.padding(16);
                                Column.backgroundColor('#FFFFFF');
                                Column.border({ width: { bottom: 1 }, color: '#F0F3F8' });
                            }, Column);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(298:15)", "entry");
                                Row.width('100%');
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(note.user?.nickname ? note.user.nickname.charAt(0) : '?');
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(299:17)", "entry");
                                Text.width(32);
                                Text.height(32);
                                Text.borderRadius(16);
                                Text.backgroundColor('#E8F0FF');
                                Text.fontColor('#1E6FFF');
                                Text.fontSize(13);
                                Text.fontWeight(FontWeight.Bold);
                                Text.textAlign(TextAlign.Center);
                                Text.margin({ right: 10 });
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(note.user?.nickname || '匿名用户');
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(304:17)", "entry");
                                Text.fontSize(13);
                                Text.fontWeight(FontWeight.Medium);
                                Text.fontColor('#1A1A2E');
                                Text.layoutWeight(1);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create('♡ ' + note.like_count);
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(307:17)", "entry");
                                Text.fontSize(12);
                                Text.fontColor('#A0ABBE');
                            }, Text);
                            Text.pop();
                            Row.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(note.content);
                                Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(312:15)", "entry");
                                Text.fontSize(14);
                                Text.fontColor('#3A3A4E');
                                Text.lineHeight(22);
                                Text.margin({ top: 10 });
                                Text.maxLines(3);
                                Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                            }, Text);
                            Text.pop();
                            Column.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.notes, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    // 书评输入弹窗
    ReviewDialog(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(335:5)", "entry");
            Column.width('80%');
            Column.padding(24);
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(12);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('写书评');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(336:7)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.margin({ bottom: 16 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ placeholder: '分享你对这本书的看法...', text: { value: this.reviewContent, changeEvent: newValue => { this.reviewContent = newValue; } } });
            TextArea.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(342:7)", "entry");
            TextArea.width('100%');
            TextArea.height(150);
            TextArea.backgroundColor('#F4F6FA');
            TextArea.borderRadius(8);
            TextArea.padding(12);
            TextArea.fontSize(14);
            TextArea.placeholderColor('#A0ABBE');
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(351:7)", "entry");
            Row.width('100%');
            Row.justifyContent(FlexAlign.SpaceBetween);
            Row.margin({ top: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('取消');
            Button.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(352:9)", "entry");
            Button.fontSize(14);
            Button.fontColor('#6B7A99');
            Button.backgroundColor('#F4F6FA');
            Button.borderRadius(20);
            Button.padding({ left: 24, right: 24, top: 8, bottom: 8 });
            Button.onClick(() => {
                this.isReviewDialogOpen = false;
                this.reviewContent = '';
            });
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('发布');
            Button.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(363:9)", "entry");
            Button.fontSize(14);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor('#1E6FFF');
            Button.borderRadius(20);
            Button.padding({ left: 24, right: 24, top: 8, bottom: 8 });
            Button.onClick(() => this.submitReview());
        }, Button);
        Button.pop();
        Row.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(382:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
            Column.bindSheet(this.isReviewDialogOpen, { builder: () => {
                    this.ReviewDialog.call(this);
                } }, {
                height: SheetSize.FIT_CONTENT,
                dragBar: false,
                onDisappear: () => {
                    this.isReviewDialogOpen = false;
                }
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(384:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(385:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('书籍详情');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(388:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('分享');
            Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(391:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#1E6FFF');
            Text.padding(16);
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
                        Column.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(398:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(399:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.TabBar.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.activeTab === 'info') {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.InfoTab.bind(this)();
                            });
                        }
                        else if (this.activeTab === 'chapters') {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.ChaptersTab.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(2, () => {
                                this.NotesTab.bind(this)();
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 底部操作栏
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(416:9)", "entry");
                        // 底部操作栏
                        Row.width('100%');
                        // 底部操作栏
                        Row.padding({ left: 16, right: 16, top: 12, bottom: 24 });
                        // 底部操作栏
                        Row.backgroundColor('#FFFFFF');
                        // 底部操作栏
                        Row.border({ width: { top: 1 }, color: '#F0F3F8' });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.isInShelf) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('已在书架');
                                    Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(418:13)", "entry");
                                    Text.layoutWeight(1);
                                    Text.height(44);
                                    Text.textAlign(TextAlign.Center);
                                    Text.fontSize(15);
                                    Text.fontColor('#A0ABBE');
                                    Text.backgroundColor('#F4F6FA');
                                    Text.borderRadius(22);
                                }, Text);
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('加入书架');
                                    Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(423:13)", "entry");
                                    Text.layoutWeight(1);
                                    Text.height(44);
                                    Text.textAlign(TextAlign.Center);
                                    Text.fontSize(15);
                                    Text.fontColor('#1E6FFF');
                                    Text.backgroundColor('#E8F0FF');
                                    Text.borderRadius(22);
                                    Text.onClick(() => this.addToShelf());
                                }, Text);
                                Text.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('开始阅读');
                        Text.debugLine("entry/src/main/ets/pages/read/BookDetailPage.ets(430:11)", "entry");
                        Text.layoutWeight(1);
                        Text.height(44);
                        Text.textAlign(TextAlign.Center);
                        Text.fontSize(15);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#1E6FFF');
                        Text.borderRadius(22);
                        Text.margin({ left: 12 });
                        Text.onClick(() => {
                            if (this.chapters.length > 0) {
                                router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: this.bookId, chapterId: this.chapters[0].id } });
                            }
                            else {
                                promptAction.showToast({ message: '暂无章节', duration: 2000 });
                            }
                        });
                    }, Text);
                    Text.pop();
                    // 底部操作栏
                    Row.pop();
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
        return "BookDetailPage";
    }
}
registerNamedRoute(() => new BookDetailPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/read/BookDetailPage", pageFullPath: "entry/src/main/ets/pages/read/BookDetailPage", integratedHsp: "false", moduleType: "followWithHap" });
