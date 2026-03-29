if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BookSelectPage_Params {
    books?: HotBook[];
    isLoading?: boolean;
    searchKeyword?: string;
    selectedBookId?: number | undefined;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { bookApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { HotBook } from "@normalized:N&&&entry/src/main/ets/api/index&";
interface SimpleBook {
    id: number;
    title: string;
    author: string;
    category: string;
}
class BookSelectPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__books = new ObservedPropertyObjectPU([], this, "books");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__searchKeyword = new ObservedPropertySimplePU('', this, "searchKeyword");
        this.__selectedBookId = new ObservedPropertyObjectPU(undefined, this, "selectedBookId");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BookSelectPage_Params) {
        if (params.books !== undefined) {
            this.books = params.books;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.searchKeyword !== undefined) {
            this.searchKeyword = params.searchKeyword;
        }
        if (params.selectedBookId !== undefined) {
            this.selectedBookId = params.selectedBookId;
        }
    }
    updateStateVars(params: BookSelectPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__books.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__searchKeyword.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedBookId.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__books.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__searchKeyword.aboutToBeDeleted();
        this.__selectedBookId.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __books: ObservedPropertyObjectPU<HotBook[]>;
    get books() {
        return this.__books.get();
    }
    set books(newValue: HotBook[]) {
        this.__books.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __searchKeyword: ObservedPropertySimplePU<string>;
    get searchKeyword() {
        return this.__searchKeyword.get();
    }
    set searchKeyword(newValue: string) {
        this.__searchKeyword.set(newValue);
    }
    private __selectedBookId: ObservedPropertyObjectPU<number | undefined>;
    get selectedBookId() {
        return this.__selectedBookId.get();
    }
    set selectedBookId(newValue: number | undefined) {
        this.__selectedBookId.set(newValue);
    }
    aboutToAppear() {
        this.loadBooks();
    }
    async loadBooks() {
        this.isLoading = true;
        try {
            const res = await bookApi.getHotBooks();
            if (res.code === 200 && res.data) {
                this.books = res.data;
            }
        }
        catch (err) {
            console.error('Load books error:', err);
        }
        finally {
            this.isLoading = false;
        }
    }
    async searchBooks() {
        if (!this.searchKeyword.trim()) {
            this.loadBooks();
            return;
        }
        this.isLoading = true;
        try {
            const res = await bookApi.searchBooks(this.searchKeyword);
            if (res.code === 200 && res.data) {
                this.books = res.data.map((book): HotBook => ({
                    id: book.id,
                    title: book.title,
                    author: book.author.nickname,
                    cover: book.cover,
                    category: book.category,
                    rating: 0,
                    readCount: '0',
                    friendCount: 0
                }));
            }
        }
        catch (err) {
            console.error('Search books error:', err);
        }
        finally {
            this.isLoading = false;
        }
    }
    confirmSelection() {
        if (this.selectedBookId === undefined) {
            promptAction.showToast({ message: '请选择一本书', duration: 2000 });
            return;
        }
        const selectedBook = this.books.find(b => b.id === this.selectedBookId);
        if (selectedBook) {
            const eventHub = getContext(this).eventHub;
            eventHub.emit('bookSelected', selectedBook);
            router.back();
        }
    }
    BookItem(book: HotBook, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(80:5)", "entry");
            Row.width('100%');
            Row.padding(12);
            Row.backgroundColor('#FFFFFF');
            Row.borderRadius(8);
            Row.margin({ bottom: 8 });
            Row.onClick(() => {
                this.selectedBookId = book.id;
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(81:7)", "entry");
            Stack.margin({ right: 12 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(82:9)", "entry");
            Column.width(60);
            Column.height(80);
            Column.borderRadius(4);
            Column.backgroundColor('#D0E4FF');
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.title ? book.title.charAt(0) : '?');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(86:9)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1E6FFF');
        }, Text);
        Text.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(91:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.title);
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(92:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.author || '未知作者');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(95:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.category || '其他');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(98:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#FFFFFF');
            Text.backgroundColor('#1E6FFF');
            Text.padding({ left: 6, right: 6, top: 2, bottom: 2 });
            Text.borderRadius(4);
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.selectedBookId === book.id) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✓');
                        Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(109:9)", "entry");
                        Text.fontSize(20);
                        Text.fontColor('#1E6FFF');
                        Text.width(28);
                        Text.height(28);
                        Text.border({ width: 2, color: '#1E6FFF' });
                        Text.borderRadius(14);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(116:9)", "entry");
                        Column.width(28);
                        Column.height(28);
                        Column.border({ width: 1, color: '#D0D8E8' });
                        Column.borderRadius(14);
                    }, Column);
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(133:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(134:7)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(135:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('选择书籍');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(138:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('确定');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(141:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.selectedBookId !== undefined ? '#1E6FFF' : '#A0ABBE');
            Text.padding(16);
            Text.enabled(this.selectedBookId !== undefined);
            Text.onClick(() => this.confirmSelection());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(150:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 12, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '搜索书籍...', text: this.searchKeyword });
            TextInput.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(151:9)", "entry");
            TextInput.layoutWeight(1);
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(20);
            TextInput.padding({ left: 16, right: 16 });
            TextInput.onChange((v: string) => { this.searchKeyword = v; });
            TextInput.onSubmit(() => this.searchBooks());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索');
            Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(159:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#1E6FFF');
            Text.padding({ left: 12, right: 12 });
            Text.onClick(() => this.searchBooks());
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(169:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(170:11)", "entry");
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
                        Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(176:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无书籍');
                        Text.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(177:11)", "entry");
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
                        Scroll.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(183:9)", "entry");
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                        Scroll.layoutWeight(1);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/BookSelectPage.ets(184:11)", "entry");
                        Column.width('100%');
                        Column.padding({ left: 16, right: 16, top: 8, bottom: 16 });
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const book = _item;
                            this.BookItem.bind(this)(book);
                        };
                        this.forEachUpdateFunction(elmtId, this.books, forEachItemGenFunction);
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
        return "BookSelectPage";
    }
}
registerNamedRoute(() => new BookSelectPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/square/BookSelectPage", pageFullPath: "entry/src/main/ets/pages/square/BookSelectPage", integratedHsp: "false", moduleType: "followWithHap" });
