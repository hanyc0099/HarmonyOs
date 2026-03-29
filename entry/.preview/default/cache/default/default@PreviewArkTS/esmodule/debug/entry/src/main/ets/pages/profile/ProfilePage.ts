if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ProfilePage_Params {
    currentRoute?: string;
    user?: User | null;
    stats?: UserStats | null;
    isLoading?: boolean;
    menuGroups?: MenuGroup[];
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { BottomNav } from "@normalized:N&&&entry/src/main/ets/components/BottomNav&";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { User, UserStats } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
interface StatItem {
    label: string;
    value: string;
}
interface MenuGroup {
    items: MenuItem[];
}
interface MenuItem {
    label: string;
    value: string;
    route: string;
}
class ProfilePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/profile/ProfilePage', this, "currentRoute");
        this.__user = new ObservedPropertyObjectPU(null, this, "user");
        this.__stats = new ObservedPropertyObjectPU(null, this, "stats");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.menuGroups = [
            {
                items: [
                    { label: '阅读周报', value: '', route: 'pages/profile/WeeklyReportPage' },
                    { label: '我的书架', value: '0本', route: 'pages/shelf/ShelfPage' },
                    { label: '举报记录', value: '', route: 'pages/profile/ReportPage' },
                ]
            },
            {
                items: [
                    { label: '隐私设置', value: '', route: 'pages/profile/PrivacyPage' },
                    { label: '账号设置', value: '', route: 'pages/profile/SettingsPage' },
                ]
            }
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ProfilePage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
        if (params.user !== undefined) {
            this.user = params.user;
        }
        if (params.stats !== undefined) {
            this.stats = params.stats;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.menuGroups !== undefined) {
            this.menuGroups = params.menuGroups;
        }
    }
    updateStateVars(params: ProfilePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
        this.__user.purgeDependencyOnElmtId(rmElmtId);
        this.__stats.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        this.__user.aboutToBeDeleted();
        this.__stats.aboutToBeDeleted();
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
    private __user: ObservedPropertyObjectPU<User | null>;
    get user() {
        return this.__user.get();
    }
    set user(newValue: User | null) {
        this.__user.set(newValue);
    }
    private __stats: ObservedPropertyObjectPU<UserStats | null>;
    get stats() {
        return this.__stats.get();
    }
    set stats(newValue: UserStats | null) {
        this.__stats.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private menuGroups: MenuGroup[];
    aboutToAppear() {
        // 检查登录状态
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        this.loadData();
    }
    async loadData() {
        this.isLoading = true;
        try {
            // 获取用户信息
            const userRes = await userApi.getProfile();
            if (userRes.code === 200 && userRes.data) {
                this.user = userRes.data;
                AppStorage.setOrCreate('user', userRes.data);
            }
            else if (userRes.code === 401) {
                promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
                return;
            }
            else {
                // 从本地存储获取
                const storedUser: User | undefined = AppStorage.get('user');
                if (storedUser) {
                    this.user = storedUser;
                }
            }
            // 获取用户统计
            const statsRes = await userApi.getStats();
            if (statsRes.code === 200 && statsRes.data) {
                this.stats = statsRes.data;
            }
            else if (statsRes.code === 401) {
                promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
                return;
            }
        }
        catch (error) {
            console.error('Load profile error:', error);
            const storedUser: User | undefined = AppStorage.get('user');
            if (storedUser) {
                this.user = storedUser;
            }
        }
        finally {
            this.isLoading = false;
        }
    }
    getDisplayStats(): StatItem[] {
        if (this.stats) {
            return [
                { label: '在读', value: this.stats.reading.toString() },
                { label: '已读', value: this.stats.finished.toString() },
                { label: '书友', value: this.stats.friends.toString() },
                { label: '笔记', value: this.stats.notes.toString() },
            ];
        }
        return [
            { label: '在读', value: '0' },
            { label: '已读', value: '0' },
            { label: '书友', value: '0' },
            { label: '笔记', value: '0' },
        ];
    }
    getNickname(): string {
        return this.user?.nickname || '书友';
    }
    getPhone(): string {
        if (this.user?.phone) {
            return this.user.phone.substring(0, 3) + '****' + this.user.phone.substring(7);
        }
        return '';
    }
    getAvatarText(): string {
        const nickname = this.getNickname();
        return nickname ? nickname.charAt(0) : '我';
    }
    handleLogout() {
        userApi.logout();
        AppStorage.delete('user');
        router.replaceUrl({ url: 'pages/LoginPage' });
    }
    MenuGroupCard(group: MenuGroup, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(138:5)", "entry");
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(12);
            Column.margin({ bottom: 12 });
            Column.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const item = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Row.create();
                    Row.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(140:9)", "entry");
                    Row.width('100%');
                    Row.padding({ left: 16, right: 16, top: 16, bottom: 16 });
                    Row.border({
                        width: { bottom: index < group.items.length - 1 ? 1 : 0 },
                        color: '#F0F3F8'
                    });
                    Row.alignItems(VerticalAlign.Center);
                    Row.onClick(() => { router.pushUrl({ url: item.route }); });
                }, Row);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.label);
                    Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(141:11)", "entry");
                    Text.fontSize(15);
                    Text.fontColor('#1A1A2E');
                    Text.layoutWeight(1);
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    If.create();
                    if (item.value) {
                        this.ifElseBranchUpdateFunction(0, () => {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create(item.value);
                                Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(144:13)", "entry");
                                Text.fontSize(13);
                                Text.fontColor('#A0ABBE');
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
                    Text.create('›');
                    Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(147:11)", "entry");
                    Text.fontSize(18);
                    Text.fontColor('#C0C8D8');
                }, Text);
                Text.pop();
                Row.pop();
            };
            this.forEachUpdateFunction(elmtId, group.items, forEachItemGenFunction, undefined, true, false);
        }, ForEach);
        ForEach.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(167:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(168:7)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
            Scroll.layoutWeight(1);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(169:9)", "entry");
            Column.width('100%');
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(170:11)", "entry");
            Column.width('100%');
            Column.padding({ top: 48, bottom: 20, left: 16, right: 16 });
            Column.backgroundColor('#FFFFFF');
            Column.alignItems(HorizontalAlign.Center);
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(171:13)", "entry");
            Stack.margin({ bottom: 12 });
            Stack.onClick(() => {
                router.pushUrl({ url: 'pages/profile/ChangeAvatarPage' });
            });
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.user?.avatar) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(this.user.avatar));
                        Image.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(173:17)", "entry");
                        Image.width(72);
                        Image.height(72);
                        Image.borderRadius(36);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getAvatarText());
                        Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(177:17)", "entry");
                        Text.width(72);
                        Text.height(72);
                        Text.borderRadius(36);
                        Text.backgroundColor('#1E6FFF');
                        Text.fontColor('#FFFFFF');
                        Text.fontSize(28);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✏️');
            Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(183:15)", "entry");
            Text.fontSize(14);
            Text.backgroundColor('#FFFFFF');
            Text.width(24);
            Text.height(24);
            Text.borderRadius(12);
            Text.textAlign(TextAlign.Center);
            Text.position({ x: 50, y: 50 });
        }, Text);
        Text.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getNickname());
            Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(195:13)", "entry");
            Text.fontSize(18);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.onClick(() => {
                router.pushUrl({ url: 'pages/profile/EditProfilePage' });
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getPhone());
            Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(200:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(203:13)", "entry");
            Row.width('100%');
            Row.margin({ top: 20 });
            Row.padding({ top: 16, bottom: 4 });
            Row.border({ width: { top: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, index: number) => {
                const item = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(205:17)", "entry");
                    Column.layoutWeight(1);
                    Column.alignItems(HorizontalAlign.Center);
                    Column.border({
                        width: { right: index < this.getDisplayStats().length - 1 ? 1 : 0 },
                        color: '#F0F3F8'
                    });
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.value);
                    Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(206:19)", "entry");
                    Text.fontSize(20);
                    Text.fontWeight(FontWeight.Bold);
                    Text.fontColor('#1A1A2E');
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.label);
                    Text.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(208:19)", "entry");
                    Text.fontSize(12);
                    Text.fontColor('#A0ABBE');
                    Text.margin({ top: 4 });
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.getDisplayStats(), forEachItemGenFunction, undefined, true, false);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(230:11)", "entry");
            Column.width('100%');
            Column.padding({ left: 12, right: 12 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const group = _item;
                this.MenuGroupCard.bind(this)(group);
            };
            this.forEachUpdateFunction(elmtId, this.menuGroups, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 退出登录按钮
            Button.createWithLabel('退出登录');
            Button.debugLine("entry/src/main/ets/pages/profile/ProfilePage.ets(236:13)", "entry");
            // 退出登录按钮
            Button.width('100%');
            // 退出登录按钮
            Button.height(48);
            // 退出登录按钮
            Button.fontSize(16);
            // 退出登录按钮
            Button.fontColor('#E74C3C');
            // 退出登录按钮
            Button.backgroundColor('#FFFFFF');
            // 退出登录按钮
            Button.borderRadius(12);
            // 退出登录按钮
            Button.margin({ top: 12 });
            // 退出登录按钮
            Button.onClick(() => this.handleLogout());
        }, Button);
        // 退出登录按钮
        Button.pop();
        Column.pop();
        Column.pop();
        Scroll.pop();
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new BottomNav(this, {
                        currentRoute: this.currentRoute,
                        onTabChange: (route: string) => {
                            this.currentRoute = route;
                            router.replaceUrl({ url: route });
                        }
                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/profile/ProfilePage.ets", line: 257, col: 7 });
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
        return "ProfilePage";
    }
}
registerNamedRoute(() => new ProfilePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/ProfilePage", pageFullPath: "entry/src/main/ets/pages/profile/ProfilePage", integratedHsp: "false", moduleType: "followWithHap" });
