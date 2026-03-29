if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MessagePage_Params {
    currentRoute?: string;
    conversations?: Conversation[];
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { BottomNav } from "@normalized:N&&&entry/src/main/ets/components/BottomNav&";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Conversation } from "@normalized:N&&&entry/src/main/ets/api/index&";
class MessagePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/message/MessagePage', this, "currentRoute");
        this.__conversations = new ObservedPropertyObjectPU([], this, "conversations");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MessagePage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
        if (params.conversations !== undefined) {
            this.conversations = params.conversations;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: MessagePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
        this.__conversations.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        this.__conversations.aboutToBeDeleted();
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
    private __conversations: ObservedPropertyObjectPU<Conversation[]>;
    get conversations() {
        return this.__conversations.get();
    }
    set conversations(newValue: Conversation[]) {
        this.__conversations.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    aboutToAppear() {
        this.loadConversations();
    }
    async loadConversations() {
        // 检查登录状态
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.getConversations();
            if (res.code === 200 && res.data) {
                this.conversations = res.data;
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
                return;
            }
            else {
                this.conversations = [];
            }
        }
        catch (error) {
            console.error('Load conversations error:', error);
            this.conversations = [];
        }
        finally {
            this.isLoading = false;
        }
    }
    getAvatarText(nickname: string): string {
        return nickname ? nickname.charAt(0) : '?';
    }
    ConversationRow(item: Conversation, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(52:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 14, bottom: 14, left: 16, right: 16 });
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
            Row.backgroundColor('#FFFFFF');
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => {
                router.pushUrl({ url: 'pages/message/ChatPage', params: { userId: item.id, nickname: item.nickname } });
            });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(53:7)", "entry");
            Stack.margin({ right: 12 });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText(item.nickname));
            Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(54:9)", "entry");
            Text.width(46);
            Text.height(46);
            Text.borderRadius(23);
            Text.backgroundColor(item.isCheckin ? '#E8F0FF' : '#F0F3F8');
            Text.fontColor(item.isCheckin ? '#1E6FFF' : '#6B7A99');
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.unread > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.unread.toString());
                        Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(61:11)", "entry");
                        Text.width(18);
                        Text.height(18);
                        Text.borderRadius(9);
                        Text.backgroundColor('#E74C3C');
                        Text.fontColor('#FFFFFF');
                        Text.fontSize(10);
                        Text.textAlign(TextAlign.Center);
                        Text.position({ x: 28, y: 0 });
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
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(70:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(71:9)", "entry");
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.nickname);
            Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(72:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.time);
            Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(75:11)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(79:9)", "entry");
            Row.width('100%');
            Row.margin({ top: 4 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.isCheckin) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('📖 ');
                        Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(81:13)", "entry");
                        Text.fontSize(12);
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
            Text.create(item.lastMsg);
            Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(84:11)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
            Text.maxLines(1);
            Text.textOverflow({ overflow: TextOverflow.Ellipsis });
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(105:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(106:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 48, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('消息');
            Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(107:9)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(116:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(117:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.conversations.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(124:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无消息');
                        Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(125:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('与书友互动，分享阅读心得');
                        Text.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(128:11)", "entry");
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
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(136:9)", "entry");
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                        Scroll.layoutWeight(1);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/MessagePage.ets(137:11)", "entry");
                        Column.width('100%');
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.ConversationRow.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.conversations, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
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
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/message/MessagePage.ets", line: 150, col: 7 });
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
        return "MessagePage";
    }
}
registerNamedRoute(() => new MessagePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/message/MessagePage", pageFullPath: "entry/src/main/ets/pages/message/MessagePage", integratedHsp: "false", moduleType: "followWithHap" });
