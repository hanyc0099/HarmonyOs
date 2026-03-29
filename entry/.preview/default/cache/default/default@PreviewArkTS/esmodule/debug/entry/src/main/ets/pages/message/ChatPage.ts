if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChatPage_Params {
    userId?: number;
    nickname?: string;
    messages?: Message[];
    inputText?: string;
    isLoading?: boolean;
    currentUser?: User | null;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Message, User } from "@normalized:N&&&entry/src/main/ets/api/index&";
class ChatPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__userId = new ObservedPropertySimplePU(0, this, "userId");
        this.__nickname = new ObservedPropertySimplePU('', this, "nickname");
        this.__messages = new ObservedPropertyObjectPU([], this, "messages");
        this.__inputText = new ObservedPropertySimplePU('', this, "inputText");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__currentUser = new ObservedPropertyObjectPU(null, this, "currentUser");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChatPage_Params) {
        if (params.userId !== undefined) {
            this.userId = params.userId;
        }
        if (params.nickname !== undefined) {
            this.nickname = params.nickname;
        }
        if (params.messages !== undefined) {
            this.messages = params.messages;
        }
        if (params.inputText !== undefined) {
            this.inputText = params.inputText;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.currentUser !== undefined) {
            this.currentUser = params.currentUser;
        }
    }
    updateStateVars(params: ChatPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__userId.purgeDependencyOnElmtId(rmElmtId);
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__messages.purgeDependencyOnElmtId(rmElmtId);
        this.__inputText.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__currentUser.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__userId.aboutToBeDeleted();
        this.__nickname.aboutToBeDeleted();
        this.__messages.aboutToBeDeleted();
        this.__inputText.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__currentUser.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __userId: ObservedPropertySimplePU<number>;
    get userId() {
        return this.__userId.get();
    }
    set userId(newValue: number) {
        this.__userId.set(newValue);
    }
    private __nickname: ObservedPropertySimplePU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
    }
    private __messages: ObservedPropertyObjectPU<Message[]>;
    get messages() {
        return this.__messages.get();
    }
    set messages(newValue: Message[]) {
        this.__messages.set(newValue);
    }
    private __inputText: ObservedPropertySimplePU<string>;
    get inputText() {
        return this.__inputText.get();
    }
    set inputText(newValue: string) {
        this.__inputText.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __currentUser: ObservedPropertyObjectPU<User | null>;
    get currentUser() {
        return this.__currentUser.get();
    }
    set currentUser(newValue: User | null) {
        this.__currentUser.set(newValue);
    }
    aboutToAppear() {
        const params = router.getParams() as Record<string, string | number>;
        if (params) {
            this.userId = params.userId as number || 0;
            this.nickname = params.nickname as string || '';
            this.loadMessages();
            // 获取当前用户信息
            const user: User | undefined = AppStorage.get('user');
            if (user) {
                this.currentUser = user;
            }
        }
    }
    async loadMessages() {
        this.isLoading = true;
        try {
            const res = await userApi.getMessages(this.userId);
            if (res.code === 200 && res.data) {
                this.messages = res.data;
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
        }
        catch (error) {
            console.error('Load messages error:', error);
        }
        finally {
            this.isLoading = false;
        }
    }
    async sendMessage() {
        if (!this.inputText.trim()) {
            return;
        }
        const content = this.inputText.trim();
        this.inputText = '';
        try {
            const res = await userApi.sendMessage(this.userId, content, 'text');
            if (res.code === 200) {
                this.loadMessages();
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '发送失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Send message error:', error);
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
    }
    formatTime(timeStr: string): string {
        const date = new Date(timeStr);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }
    isSelfMessage(item: Message): boolean {
        return item.sender.id === this.currentUser?.id;
    }
    MessageItem(item: Message, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(83:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 12, right: 12, top: 8, bottom: 8 });
            Row.justifyContent(this.isSelfMessage(item) ? FlexAlign.End : FlexAlign.Start);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!this.isSelfMessage(item)) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.sender.nickname ? item.sender.nickname.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(85:9)", "entry");
                        Text.width(36);
                        Text.height(36);
                        Text.borderRadius(18);
                        Text.backgroundColor('#E8F0FF');
                        Text.fontColor('#1E6FFF');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ right: 8 });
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
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(93:7)", "entry");
            Column.alignItems(this.isSelfMessage(item) ? HorizontalAlign.End : HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.content);
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(94:9)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.isSelfMessage(item) ? '#FFFFFF' : '#1A1A2E');
            Text.padding(12);
            Text.backgroundColor(this.isSelfMessage(item) ? '#1E6FFF' : '#F4F6FA');
            Text.borderRadius(12);
            Text.border({
                radius: {
                    topLeft: this.isSelfMessage(item) ? 12 : 4,
                    topRight: this.isSelfMessage(item) ? 4 : 12,
                    bottomLeft: 12,
                    bottomRight: 12
                }
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatTime(item.created_at));
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(108:9)", "entry");
            Text.fontSize(10);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 4 });
            Text.alignSelf(this.isSelfMessage(item) ? ItemAlign.End : ItemAlign.Start);
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isSelfMessage(item)) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.sender.nickname ? item.sender.nickname.charAt(0) : '我');
                        Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(117:9)", "entry");
                        Text.width(36);
                        Text.height(36);
                        Text.borderRadius(18);
                        Text.backgroundColor('#1E6FFF');
                        Text.fontColor('#FFFFFF');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ left: 8 });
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
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(131:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(133:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(134:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(137:9)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.nickname || '聊天');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(138:11)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('在线');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(140:11)", "entry");
            Text.fontSize(12);
            Text.fontColor('#27AE60');
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('···');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(145:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading && this.messages.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(152:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(153:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.messages.length === 0) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(159:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无消息');
                        Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(160:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('开始聊天吧');
                        Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(162:11)", "entry");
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
                        Scroll.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(169:9)", "entry");
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                        Scroll.layoutWeight(1);
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(170:11)", "entry");
                        Column.width('100%');
                        Column.padding({ top: 12, bottom: 12 });
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const item = _item;
                            this.MessageItem.bind(this)(item);
                        };
                        this.forEachUpdateFunction(elmtId, this.messages, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                    Column.pop();
                    Scroll.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 底部输入栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(185:7)", "entry");
            // 底部输入栏
            Row.width('100%');
            // 底部输入栏
            Row.padding({ left: 8, right: 8, top: 8, bottom: 24 });
            // 底部输入栏
            Row.backgroundColor('#FFFFFF');
            // 底部输入栏
            Row.border({ width: { top: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('😊');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(186:9)", "entry");
            Text.fontSize(24);
            Text.padding(8);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '输入消息...', text: this.inputText });
            TextInput.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(189:9)", "entry");
            TextInput.layoutWeight(1);
            TextInput.height(44);
            TextInput.fontSize(14);
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(22);
            TextInput.padding({ left: 16, right: 16 });
            TextInput.onChange((v: string) => { this.inputText = v; });
            TextInput.onSubmit(() => this.sendMessage());
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.inputText ? '发送' : '+');
            Text.debugLine("entry/src/main/ets/pages/message/ChatPage.ets(196:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.inputText ? '#1E6FFF' : '#A0ABBE');
            Text.padding(12);
            Text.onClick(() => this.sendMessage());
        }, Text);
        Text.pop();
        // 底部输入栏
        Row.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ChatPage";
    }
}
registerNamedRoute(() => new ChatPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/message/ChatPage", pageFullPath: "entry/src/main/ets/pages/message/ChatPage", integratedHsp: "false", moduleType: "followWithHap" });
