if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SearchPage_Params {
    searchText?: string;
    searchHistory?: string[];
    hotKeywords?: string[];
    searchResults?: Book[];
    isSearching?: boolean;
    hasSearched?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { bookApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Book } from "@normalized:N&&&entry/src/main/ets/api/index&";
class SearchPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__searchText = new ObservedPropertySimplePU('', this, "searchText");
        this.__searchHistory = new ObservedPropertyObjectPU([], this, "searchHistory");
        this.__hotKeywords = new ObservedPropertyObjectPU(['科幻', '三体', '历史', '言情', '悬疑', '武侠'], this, "hotKeywords");
        this.__searchResults = new ObservedPropertyObjectPU([], this, "searchResults");
        this.__isSearching = new ObservedPropertySimplePU(false, this, "isSearching");
        this.__hasSearched = new ObservedPropertySimplePU(false, this, "hasSearched");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SearchPage_Params) {
        if (params.searchText !== undefined) {
            this.searchText = params.searchText;
        }
        if (params.searchHistory !== undefined) {
            this.searchHistory = params.searchHistory;
        }
        if (params.hotKeywords !== undefined) {
            this.hotKeywords = params.hotKeywords;
        }
        if (params.searchResults !== undefined) {
            this.searchResults = params.searchResults;
        }
        if (params.isSearching !== undefined) {
            this.isSearching = params.isSearching;
        }
        if (params.hasSearched !== undefined) {
            this.hasSearched = params.hasSearched;
        }
    }
    updateStateVars(params: SearchPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__searchText.purgeDependencyOnElmtId(rmElmtId);
        this.__searchHistory.purgeDependencyOnElmtId(rmElmtId);
        this.__hotKeywords.purgeDependencyOnElmtId(rmElmtId);
        this.__searchResults.purgeDependencyOnElmtId(rmElmtId);
        this.__isSearching.purgeDependencyOnElmtId(rmElmtId);
        this.__hasSearched.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__searchText.aboutToBeDeleted();
        this.__searchHistory.aboutToBeDeleted();
        this.__hotKeywords.aboutToBeDeleted();
        this.__searchResults.aboutToBeDeleted();
        this.__isSearching.aboutToBeDeleted();
        this.__hasSearched.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __searchText: ObservedPropertySimplePU<string>;
    get searchText() {
        return this.__searchText.get();
    }
    set searchText(newValue: string) {
        this.__searchText.set(newValue);
    }
    private __searchHistory: ObservedPropertyObjectPU<string[]>;
    get searchHistory() {
        return this.__searchHistory.get();
    }
    set searchHistory(newValue: string[]) {
        this.__searchHistory.set(newValue);
    }
    private __hotKeywords: ObservedPropertyObjectPU<string[]>;
    get hotKeywords() {
        return this.__hotKeywords.get();
    }
    set hotKeywords(newValue: string[]) {
        this.__hotKeywords.set(newValue);
    }
    private __searchResults: ObservedPropertyObjectPU<Book[]>;
    get searchResults() {
        return this.__searchResults.get();
    }
    set searchResults(newValue: Book[]) {
        this.__searchResults.set(newValue);
    }
    private __isSearching: ObservedPropertySimplePU<boolean>;
    get isSearching() {
        return this.__isSearching.get();
    }
    set isSearching(newValue: boolean) {
        this.__isSearching.set(newValue);
    }
    private __hasSearched: ObservedPropertySimplePU<boolean>;
    get hasSearched() {
        return this.__hasSearched.get();
    }
    set hasSearched(newValue: boolean) {
        this.__hasSearched.set(newValue);
    }
    aboutToAppear() {
        // 加载搜索历史
        const history: string[] = AppStorage.get('searchHistory') || [];
        this.searchHistory = history;
    }
    async doSearch(keyword: string = this.searchText) {
        if (!keyword.trim()) {
            promptAction.showToast({ message: '请输入搜索关键词', duration: 2000 });
            return;
        }
        this.searchText = keyword;
        this.isSearching = true;
        this.hasSearched = true;
        try {
            const res = await bookApi.getBookList(undefined, keyword);
            if (res.code === 200 && res.data) {
                this.searchResults = res.data;
            }
            else {
                this.searchResults = [];
            }
            // 保存搜索历史
            this.saveSearchHistory(keyword);
        }
        catch (error) {
            console.error('Search error:', error);
            this.searchResults = [];
        }
        finally {
            this.isSearching = false;
        }
    }
    saveSearchHistory(keyword: string) {
        // 去重并限制数量
        const newHistory = [keyword, ...this.searchHistory.filter(h => h !== keyword)].slice(0, 10);
        this.searchHistory = newHistory;
        AppStorage.setOrCreate('searchHistory', newHistory);
    }
    clearHistory() {
        this.searchHistory = [];
        AppStorage.delete('searchHistory');
    }
    SearchBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SearchPage.ets(63:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 4, right: 4, top: 48, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(64:7)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(12);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SearchPage.ets(68:7)", "entry");
            Row.layoutWeight(1);
            Row.height(40);
            Row.backgroundColor('#F4F6FA');
            Row.borderRadius(20);
            Row.padding({ left: 12, right: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('🔍');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(69:9)", "entry");
            Text.fontSize(14);
            Text.margin({ right: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '搜索书名、作者...', text: this.searchText });
            TextInput.debugLine("entry/src/main/ets/pages/SearchPage.ets(71:9)", "entry");
            TextInput.layoutWeight(1);
            TextInput.height(40);
            TextInput.fontSize(14);
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('transparent');
            TextInput.onChange((v: string) => { this.searchText = v; });
            TextInput.onSubmit(() => this.doSearch());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.searchText.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('✕');
                        Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(79:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                        Text.onClick(() => { this.searchText = ''; });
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
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(90:7)", "entry");
            Text.fontSize(14);
            Text.fontColor('#1E6FFF');
            Text.padding(12);
            Text.onClick(() => this.doSearch());
        }, Text);
        Text.pop();
        Row.pop();
    }
    BookItem(book: Book, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/SearchPage.ets(103:5)", "entry");
            Row.width('100%');
            Row.padding(16);
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
            Row.onClick(() => {
                router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: book.id } });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/SearchPage.ets(104:7)", "entry");
            Stack.margin({ right: 12 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(105:9)", "entry");
            Column.width(70);
            Column.height(100);
            Column.borderRadius(6);
            Column.backgroundColor('#D0E4FF');
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.title ? book.title.charAt(0) : '?');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(109:9)", "entry");
            Text.fontSize(24);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1E6FFF');
        }, Text);
        Text.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(114:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.title || '未知书名');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(115:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.author?.nickname || '未知作者');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(118:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.category || '其他');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(120:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#1E6FFF');
            Text.backgroundColor('#E8F0FF');
            Text.padding({ left: 6, right: 6, top: 2, bottom: 2 });
            Text.borderRadius(4);
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(book.description || '暂无简介');
            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(126:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 6 });
            Text.maxLines(2);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(144:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.SearchBar.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isSearching) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(148:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('搜索中...');
                        Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(149:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.hasSearched) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        // 搜索结果
                        if (this.searchResults.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(157:11)", "entry");
                                    Column.layoutWeight(1);
                                    Column.justifyContent(FlexAlign.Center);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('未找到相关书籍');
                                    Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(158:13)", "entry");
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
                                    Scroll.create();
                                    Scroll.debugLine("entry/src/main/ets/pages/SearchPage.ets(164:11)", "entry");
                                    Scroll.layoutWeight(1);
                                    Scroll.scrollBar(BarState.Off);
                                    Scroll.backgroundColor('#F4F6FA');
                                }, Scroll);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(165:13)", "entry");
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(`找到 ${this.searchResults.length} 本相关书籍`);
                                    Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(166:15)", "entry");
                                    Text.fontSize(13);
                                    Text.fontColor('#A0ABBE');
                                    Text.padding({ left: 16, top: 12, bottom: 8 });
                                    Text.width('100%');
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const book = _item;
                                        this.BookItem.bind(this)(book);
                                    };
                                    this.forEachUpdateFunction(elmtId, this.searchResults, forEachItemGenFunction);
                                }, ForEach);
                                ForEach.pop();
                                Column.pop();
                                Scroll.pop();
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 搜索历史和热门搜索
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/SearchPage.ets(182:9)", "entry");
                        // 搜索历史和热门搜索
                        Scroll.layoutWeight(1);
                        // 搜索历史和热门搜索
                        Scroll.scrollBar(BarState.Off);
                        // 搜索历史和热门搜索
                        Scroll.backgroundColor('#F4F6FA');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(183:11)", "entry");
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        // 搜索历史
                        if (this.searchHistory.length > 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(186:15)", "entry");
                                    Column.width('100%');
                                    Column.padding(16);
                                    Column.backgroundColor('#FFFFFF');
                                    Column.margin({ bottom: 8 });
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Row.create();
                                    Row.debugLine("entry/src/main/ets/pages/SearchPage.ets(187:17)", "entry");
                                    Row.width('100%');
                                    Row.margin({ bottom: 12 });
                                }, Row);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('搜索历史');
                                    Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(188:19)", "entry");
                                    Text.fontSize(14);
                                    Text.fontWeight(FontWeight.Medium);
                                    Text.fontColor('#1A1A2E');
                                    Text.layoutWeight(1);
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('清空');
                                    Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(191:19)", "entry");
                                    Text.fontSize(13);
                                    Text.fontColor('#A0ABBE');
                                    Text.onClick(() => this.clearHistory());
                                }, Text);
                                Text.pop();
                                Row.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Flex.create({ wrap: FlexWrap.Wrap });
                                    Flex.debugLine("entry/src/main/ets/pages/SearchPage.ets(197:17)", "entry");
                                }, Flex);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    ForEach.create();
                                    const forEachItemGenFunction = _item => {
                                        const keyword = _item;
                                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                                            Text.create(keyword);
                                            Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(199:21)", "entry");
                                            Text.fontSize(13);
                                            Text.fontColor('#6B7A99');
                                            Text.backgroundColor('#F4F6FA');
                                            Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                                            Text.borderRadius(16);
                                            Text.margin({ right: 8, bottom: 8 });
                                            Text.onClick(() => this.doSearch(keyword));
                                        }, Text);
                                        Text.pop();
                                    };
                                    this.forEachUpdateFunction(elmtId, this.searchHistory, forEachItemGenFunction);
                                }, ForEach);
                                ForEach.pop();
                                Flex.pop();
                                Column.pop();
                            });
                        }
                        // 热门搜索
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 热门搜索
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/SearchPage.ets(216:13)", "entry");
                        // 热门搜索
                        Column.width('100%');
                        // 热门搜索
                        Column.padding(16);
                        // 热门搜索
                        Column.backgroundColor('#FFFFFF');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('热门搜索');
                        Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(217:15)", "entry");
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Medium);
                        Text.fontColor('#1A1A2E');
                        Text.width('100%');
                        Text.margin({ bottom: 12 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Flex.create({ wrap: FlexWrap.Wrap });
                        Flex.debugLine("entry/src/main/ets/pages/SearchPage.ets(222:15)", "entry");
                    }, Flex);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = (_item, index: number) => {
                            const keyword = _item;
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Row.create();
                                Row.debugLine("entry/src/main/ets/pages/SearchPage.ets(224:19)", "entry");
                                Row.backgroundColor('#F4F6FA');
                                Row.padding({ left: 12, right: 12, top: 6, bottom: 6 });
                                Row.borderRadius(16);
                                Row.margin({ right: 8, bottom: 8 });
                                Row.onClick(() => this.doSearch(keyword));
                            }, Row);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(`${index + 1}`);
                                Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(225:21)", "entry");
                                Text.fontSize(11);
                                Text.fontColor(index < 3 ? '#E74C3C' : '#A0ABBE');
                                Text.width(18);
                            }, Text);
                            Text.pop();
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(keyword);
                                Text.debugLine("entry/src/main/ets/pages/SearchPage.ets(228:21)", "entry");
                                Text.fontSize(13);
                                Text.fontColor('#1A1A2E');
                            }, Text);
                            Text.pop();
                            Row.pop();
                        };
                        this.forEachUpdateFunction(elmtId, this.hotKeywords, forEachItemGenFunction, undefined, true, false);
                    }, ForEach);
                    ForEach.pop();
                    Flex.pop();
                    // 热门搜索
                    Column.pop();
                    Column.pop();
                    // 搜索历史和热门搜索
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
        return "SearchPage";
    }
}
registerNamedRoute(() => new SearchPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/SearchPage", pageFullPath: "entry/src/main/ets/pages/SearchPage", integratedHsp: "false", moduleType: "followWithHap" });
