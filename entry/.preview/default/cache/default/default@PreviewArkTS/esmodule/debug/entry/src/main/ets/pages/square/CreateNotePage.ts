if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface CreateNotePage_Params {
    content?: string;
    noteType?: string;
    bookId?: number | undefined;
    selectedBook?: Book | null;
    isSubmitting?: boolean;
    typeLabels?: Map<string, string>;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { socialApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Book } from "@normalized:N&&&entry/src/main/ets/api/index&";
class CreateNotePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__content = new ObservedPropertySimplePU('', this, "content");
        this.__noteType = new ObservedPropertySimplePU('note' // note, review, post
        , this, "noteType");
        this.__bookId = new ObservedPropertyObjectPU(undefined, this, "bookId");
        this.__selectedBook = new ObservedPropertyObjectPU(null, this, "selectedBook");
        this.__isSubmitting = new ObservedPropertySimplePU(false, this, "isSubmitting");
        this.typeLabels = new Map([
            ['note', '读书笔记'],
            ['review', '书评'],
            ['post', '求书帖']
        ]);
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: CreateNotePage_Params) {
        if (params.content !== undefined) {
            this.content = params.content;
        }
        if (params.noteType !== undefined) {
            this.noteType = params.noteType;
        }
        if (params.bookId !== undefined) {
            this.bookId = params.bookId;
        }
        if (params.selectedBook !== undefined) {
            this.selectedBook = params.selectedBook;
        }
        if (params.isSubmitting !== undefined) {
            this.isSubmitting = params.isSubmitting;
        }
        if (params.typeLabels !== undefined) {
            this.typeLabels = params.typeLabels;
        }
    }
    updateStateVars(params: CreateNotePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__content.purgeDependencyOnElmtId(rmElmtId);
        this.__noteType.purgeDependencyOnElmtId(rmElmtId);
        this.__bookId.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedBook.purgeDependencyOnElmtId(rmElmtId);
        this.__isSubmitting.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__content.aboutToBeDeleted();
        this.__noteType.aboutToBeDeleted();
        this.__bookId.aboutToBeDeleted();
        this.__selectedBook.aboutToBeDeleted();
        this.__isSubmitting.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __content: ObservedPropertySimplePU<string>;
    get content() {
        return this.__content.get();
    }
    set content(newValue: string) {
        this.__content.set(newValue);
    }
    private __noteType: ObservedPropertySimplePU<string>; // note, review, post
    get noteType() {
        return this.__noteType.get();
    }
    set noteType(newValue: string) {
        this.__noteType.set(newValue);
    }
    private __bookId: ObservedPropertyObjectPU<number | undefined>;
    get bookId() {
        return this.__bookId.get();
    }
    set bookId(newValue: number | undefined) {
        this.__bookId.set(newValue);
    }
    private __selectedBook: ObservedPropertyObjectPU<Book | null>;
    get selectedBook() {
        return this.__selectedBook.get();
    }
    set selectedBook(newValue: Book | null) {
        this.__selectedBook.set(newValue);
    }
    private __isSubmitting: ObservedPropertySimplePU<boolean>;
    get isSubmitting() {
        return this.__isSubmitting.get();
    }
    set isSubmitting(newValue: boolean) {
        this.__isSubmitting.set(newValue);
    }
    private typeLabels: Map<string, string>;
    aboutToAppear() {
        // 监听书籍选择事件
        const eventHub = getContext(this).eventHub;
        eventHub.on('bookSelected', (book: Book) => {
            this.selectedBook = book;
            this.bookId = book.id;
        });
    }
    async submitNote() {
        if (!this.content.trim()) {
            promptAction.showToast({ message: '请输入内容', duration: 2000 });
            return;
        }
        this.isSubmitting = true;
        try {
            const res = await socialApi.createNote(this.content, this.noteType, this.bookId);
            if (res.code === 200) {
                promptAction.showToast({ message: '发布成功', duration: 2000 });
                router.back();
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '发布失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Submit note error:', error);
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isSubmitting = false;
        }
    }
    TypeSelector(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(57:5)", "entry");
            Row.width('100%');
            Row.margin({ bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const type = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.typeLabels.get(type) || type);
                    Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(59:9)", "entry");
                    Text.fontSize(13);
                    Text.fontColor(this.noteType === type ? '#1E6FFF' : '#6B7A99');
                    Text.backgroundColor(this.noteType === type ? '#E8F0FF' : '#F4F6FA');
                    Text.padding({ left: 14, right: 14, top: 6, bottom: 6 });
                    Text.borderRadius(16);
                    Text.margin({ right: 8 });
                    Text.onClick(() => { this.noteType = type; });
                }, Text);
                Text.pop();
            };
            this.forEachUpdateFunction(elmtId, ['note', 'review', 'post'], forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(74:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(76:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(77:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('发布');
            Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(80:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isSubmitting ? '发布中...' : '发布');
            Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(83:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.content ? '#1E6FFF' : '#A0ABBE');
            Text.padding(16);
            Text.enabled(!this.isSubmitting && !!this.content);
            Text.onClick(() => this.submitNote());
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(92:7)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(93:9)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.TypeSelector.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextArea.create({ placeholder: '分享你的阅读感悟...', text: this.content });
            TextArea.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(96:11)", "entry");
            TextArea.width('100%');
            TextArea.height(200);
            TextArea.fontSize(15);
            TextArea.fontColor('#1A1A2E');
            TextArea.placeholderColor('#A0ABBE');
            TextArea.backgroundColor('#F4F6FA');
            TextArea.borderRadius(12);
            TextArea.padding(16);
            TextArea.onChange((v: string) => { this.content = v; });
        }, TextArea);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.content.length}/500`);
            Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(107:11)", "entry");
            Text.fontSize(12);
            Text.fontColor(this.content.length > 500 ? '#E74C3C' : '#A0ABBE');
            Text.alignSelf(ItemAlign.End);
            Text.margin({ top: 8, right: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 添加书籍选项
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(114:11)", "entry");
            // 添加书籍选项
            Column.width('100%');
            // 添加书籍选项
            Column.padding(16);
            // 添加书籍选项
            Column.backgroundColor('#FFFFFF');
            // 添加书籍选项
            Column.borderRadius(12);
            // 添加书籍选项
            Column.margin({ top: 16 });
            // 添加书籍选项
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('关联书籍（可选）');
            Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(115:13)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedBook) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 显示已选中的书籍
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(121:15)", "entry");
                        // 显示已选中的书籍
                        Row.width('100%');
                        // 显示已选中的书籍
                        Row.padding(12);
                        // 显示已选中的书籍
                        Row.backgroundColor('#F4F6FA');
                        // 显示已选中的书籍
                        Row.borderRadius(8);
                        // 显示已选中的书籍
                        Row.onClick(() => {
                            router.pushUrl({ url: 'pages/square/BookSelectPage' });
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create();
                        Stack.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(122:17)", "entry");
                        Stack.margin({ right: 12 });
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(123:19)", "entry");
                        Column.width(40);
                        Column.height(56);
                        Column.borderRadius(4);
                        Column.backgroundColor('#D0E4FF');
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.selectedBook.title ? this.selectedBook.title.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(127:19)", "entry");
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1E6FFF');
                    }, Text);
                    Text.pop();
                    Stack.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(132:17)", "entry");
                        Column.layoutWeight(1);
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.selectedBook.title);
                        Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(133:19)", "entry");
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor('#1A1A2E');
                        Text.maxLines(1);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.selectedBook.author?.nickname || '未知作者');
                        Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(136:19)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#6B7A99');
                        Text.margin({ top: 4 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✕');
                        Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(143:17)", "entry");
                        Text.fontSize(16);
                        Text.fontColor('#A0ABBE');
                        Text.onClick(() => {
                            this.selectedBook = null;
                            this.bookId = undefined;
                        });
                    }, Text);
                    Text.pop();
                    // 显示已选中的书籍
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(158:15)", "entry");
                        Row.onClick(() => {
                            router.pushUrl({ url: 'pages/square/BookSelectPage' });
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('+ 选择书籍');
                        Text.debugLine("entry/src/main/ets/pages/square/CreateNotePage.ets(159:17)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#1E6FFF');
                        Text.padding({ left: 16, right: 16, top: 10, bottom: 10 });
                        Text.border({ width: 1, color: '#1E6FFF' });
                        Text.borderRadius(8);
                    }, Text);
                    Text.pop();
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        // 添加书籍选项
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "CreateNotePage";
    }
}
registerNamedRoute(() => new CreateNotePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/square/CreateNotePage", pageFullPath: "entry/src/main/ets/pages/square/CreateNotePage", integratedHsp: "false", moduleType: "followWithHap" });
