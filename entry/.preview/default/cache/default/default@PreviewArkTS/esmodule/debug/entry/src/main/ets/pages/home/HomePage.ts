if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface HomePage_Params {
    currentRoute?: string;
    searchText?: string;
    hotBooks?: HotBook[];
    journals?: JournalDisplay[];
    readingFriends?: ReadingFriend[];
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { BottomNav } from "@normalized:N&&&entry/src/main/ets/components/BottomNav&";
import { bookApi, userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { HotBook, ReadingFriend } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
interface FriendItemData {
    name: string;
    book: string;
    avatar: string;
}
interface JournalDisplay {
    id: number;
    title: string;
    desc: string;
}
class HomePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/home/HomePage', this, "currentRoute");
        this.__searchText = new ObservedPropertySimplePU('', this, "searchText");
        this.__hotBooks = new ObservedPropertyObjectPU([], this, "hotBooks");
        this.__journals = new ObservedPropertyObjectPU([], this, "journals");
        this.__readingFriends = new ObservedPropertyObjectPU([], this, "readingFriends");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: HomePage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
        if (params.searchText !== undefined) {
            this.searchText = params.searchText;
        }
        if (params.hotBooks !== undefined) {
            this.hotBooks = params.hotBooks;
        }
        if (params.journals !== undefined) {
            this.journals = params.journals;
        }
        if (params.readingFriends !== undefined) {
            this.readingFriends = params.readingFriends;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: HomePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
        this.__searchText.purgeDependencyOnElmtId(rmElmtId);
        this.__hotBooks.purgeDependencyOnElmtId(rmElmtId);
        this.__journals.purgeDependencyOnElmtId(rmElmtId);
        this.__readingFriends.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        this.__searchText.aboutToBeDeleted();
        this.__hotBooks.aboutToBeDeleted();
        this.__journals.aboutToBeDeleted();
        this.__readingFriends.aboutToBeDeleted();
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
    private __searchText: ObservedPropertySimplePU<string>;
    get searchText() {
        return this.__searchText.get();
    }
    set searchText(newValue: string) {
        this.__searchText.set(newValue);
    }
    private __hotBooks: ObservedPropertyObjectPU<HotBook[]>;
    get hotBooks() {
        return this.__hotBooks.get();
    }
    set hotBooks(newValue: HotBook[]) {
        this.__hotBooks.set(newValue);
    }
    private __journals: ObservedPropertyObjectPU<JournalDisplay[]>;
    get journals() {
        return this.__journals.get();
    }
    set journals(newValue: JournalDisplay[]) {
        this.__journals.set(newValue);
    }
    private __readingFriends: ObservedPropertyObjectPU<ReadingFriend[]>;
    get readingFriends() {
        return this.__readingFriends.get();
    }
    set readingFriends(newValue: ReadingFriend[]) {
        this.__readingFriends.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    aboutToAppear() {
        // 检查登录状态
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            // 未登录，跳转到登录页
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        this.loadData();
    }
    async loadData() {
        this.isLoading = true;
        try {
            const booksRes = await bookApi.getHotBooks();
            if (booksRes.code === 200 && booksRes.data) {
                this.hotBooks = booksRes.data;
                // 调试：打印第一本书的封面信息
                if (this.hotBooks.length > 0) {
                    console.info('First book cover:', this.hotBooks[0].cover);
                    console.info('First book title:', this.hotBooks[0].title);
                }
            }
            else if (booksRes.code === 401) {
                // 未授权，跳转到登录页
                promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
                return;
            }
            const journalsRes = await bookApi.getJournals();
            if (journalsRes.code === 200 && journalsRes.data) {
                const displayJournals: JournalDisplay[] = [];
                const slicedJournals = journalsRes.data.slice(0, 3);
                for (let i = 0; i < slicedJournals.length; i++) {
                    const j = slicedJournals[i];
                    displayJournals.push({
                        id: j.id,
                        title: j.title,
                        desc: j.description || '精彩期刊内容'
                    });
                }
                this.journals = displayJournals;
            }
            // 加载书友在读
            const friendsRes = await userApi.getReadingFriends();
            if (friendsRes.code === 200 && friendsRes.data) {
                this.readingFriends = friendsRes.data;
            }
        }
        catch (error) {
            console.error('Load home data error:', error);
            promptAction.showToast({ message: '加载失败，请检查网络', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    BookCard(item: HotBook, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(88:5)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.margin({ right: 16 });
            Column.onClick(() => {
                router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: item.id } });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/home/HomePage.ets(89:7)", "entry");
            Stack.margin({ bottom: 8 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.cover) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(item.cover));
                        Image.debugLine("entry/src/main/ets/pages/home/HomePage.ets(91:11)", "entry");
                        Image.width(90);
                        Image.height(120);
                        Image.borderRadius(8);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(97:11)", "entry");
                        Column.width(90);
                        Column.height(120);
                        Column.borderRadius(8);
                        Column.backgroundColor('#D0E4FF');
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.title.charAt(0));
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(102:11)", "entry");
                        Text.fontSize(28);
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
            Text.create(item.title);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(110:7)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.width(90);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.author);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(117:7)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 2 });
            Text.width(90);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(122:7)", "entry");
            Row.margin({ top: 4 });
            Row.width(90);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('★');
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(123:9)", "entry");
            Text.fontSize(11);
            Text.fontColor('#F39C12');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.rating.toString());
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(126:9)", "entry");
            Text.fontSize(11);
            Text.fontColor('#F39C12');
            Text.margin({ left: 2 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.friendCount > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(` · ${item.friendCount}位书友在读`);
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(131:11)", "entry");
                        Text.fontSize(10);
                        Text.fontColor('#1E6FFF');
                        Text.margin({ left: 4 });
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
        Column.pop();
    }
    JournalCard(item: JournalDisplay, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(149:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 12, bottom: 12 });
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(150:7)", "entry");
            Column.width(48);
            Column.height(48);
            Column.borderRadius(10);
            Column.backgroundColor('#E8F0FF');
            Column.margin({ right: 12 });
        }, Column);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(156:7)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.title);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(157:9)", "entry");
            Text.fontSize(14);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.desc);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(161:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('订阅');
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(168:7)", "entry");
            Text.fontSize(12);
            Text.fontColor('#1E6FFF');
            Text.border({ width: 1, color: '#1E6FFF' });
            Text.padding({ left: 12, right: 12, top: 4, bottom: 4 });
            Text.borderRadius(20);
            Text.onClick(() => this.handleSubscribe(item.id));
        }, Text);
        Text.pop();
        Row.pop();
    }
    FriendRow(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(184:5)", "entry");
            Row.padding({ left: 16, bottom: 16 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.readingFriends.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const friend = _item;
                            this.FriendItem.bind(this)(makeBuilderParameterProxy("FriendItem", { name: () => friend.name, book: () => friend.book, avatar: () => friend.avatar }));
                        };
                        this.forEachUpdateFunction(elmtId, this.readingFriends, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无书友在读');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(194:9)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                        Text.padding({ left: 16 });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
    }
    FriendItem(item: FriendItemData, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(205:5)", "entry");
            Column.alignItems(HorizontalAlign.Center);
            Column.margin({ right: 20 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.avatar);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(206:7)", "entry");
            Text.width(44);
            Text.height(44);
            Text.borderRadius(22);
            Text.backgroundColor('#E8F0FF');
            Text.fontColor('#1E6FFF');
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.name);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(215:7)", "entry");
            Text.fontSize(11);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 6 });
            Text.maxLines(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.book);
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(220:7)", "entry");
            Text.fontSize(11);
            Text.fontColor('#1E6FFF');
            Text.margin({ top: 2 });
            Text.maxLines(1);
        }, Text);
        Text.pop();
        Column.pop();
    }
    async handleSubscribe(journalId: number) {
        const res = await bookApi.subscribeJournal(journalId);
        if (res.code === 200) {
            promptAction.showToast({ message: res.message, duration: 2000 });
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(241:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(242:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 48, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('文阅');
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(243:9)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1E6FFF');
            Text.margin({ right: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(248:9)", "entry");
            Row.layoutWeight(1);
            Row.height(36);
            Row.backgroundColor('#F4F6FA');
            Row.borderRadius(18);
            Row.padding({ left: 12, right: 12 });
            Row.onClick(() => {
                router.pushUrl({ url: 'pages/SearchPage' });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('🔍');
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(249:11)", "entry");
            Text.fontSize(14);
            Text.margin({ right: 6 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('搜索书名、作者...');
            Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(252:11)", "entry");
            Text.layoutWeight(1);
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(271:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(272:11)", "entry");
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
                        Scroll.debugLine("entry/src/main/ets/pages/home/HomePage.ets(279:9)", "entry");
                        Scroll.layoutWeight(1);
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(280:11)", "entry");
                        Column.width('100%');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(281:13)", "entry");
                        Column.backgroundColor('#FFFFFF');
                        Column.margin({ bottom: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(282:15)", "entry");
                        Row.width('100%');
                        Row.padding({ left: 16, right: 16, top: 16, bottom: 12 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('热门书籍');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(283:17)", "entry");
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/home/HomePage.ets(287:17)", "entry");
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('更多 >');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(288:17)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#1E6FFF');
                        Text.onClick(() => {
                            router.pushUrl({ url: 'pages/SearchPage' });
                        });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/home/HomePage.ets(298:15)", "entry");
                        Scroll.scrollable(ScrollDirection.Horizontal);
                        Scroll.scrollBar(BarState.Off);
                        Scroll.padding({ bottom: 16 });
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(299:17)", "entry");
                        Row.padding({ left: 16 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.BookCard.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.hotBooks, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Row.pop();
                    Scroll.pop();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(313:13)", "entry");
                        Column.backgroundColor('#FFFFFF');
                        Column.margin({ bottom: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(314:15)", "entry");
                        Row.width('100%');
                        Row.padding({ left: 16, right: 16, top: 16, bottom: 12 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('书友在读');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(315:17)", "entry");
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/home/HomePage.ets(319:17)", "entry");
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('更多 >');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(320:17)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#1E6FFF');
                        Text.onClick(() => {
                            router.pushUrl({ url: 'pages/square/SquarePage' });
                        });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.FriendRow.bind(this)();
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(335:13)", "entry");
                        Column.backgroundColor('#FFFFFF');
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/home/HomePage.ets(336:15)", "entry");
                        Row.width('100%');
                        Row.padding({ left: 16, right: 16, top: 16, bottom: 4 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('期刊专栏');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(337:17)", "entry");
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Blank.create();
                        Blank.debugLine("entry/src/main/ets/pages/home/HomePage.ets(341:17)", "entry");
                    }, Blank);
                    Blank.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('更多 >');
                        Text.debugLine("entry/src/main/ets/pages/home/HomePage.ets(342:17)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#1E6FFF');
                    }, Text);
                    Text.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/home/HomePage.ets(349:15)", "entry");
                        Column.padding({ left: 16, right: 16, bottom: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.JournalCard.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.journals, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Column.pop();
                    Column.pop();
                    Scroll.pop();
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
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/home/HomePage.ets", line: 365, col: 7 });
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
        return "HomePage";
    }
}
registerNamedRoute(() => new HomePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/home/HomePage", pageFullPath: "entry/src/main/ets/pages/home/HomePage", integratedHsp: "false", moduleType: "followWithHap" });
