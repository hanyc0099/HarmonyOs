if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SettingsPage_Params {
    phone?: string;
    showLogoutDialog?: boolean;
}
import router from "@ohos:router";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { User } from "@normalized:N&&&entry/src/main/ets/api/index&";
class SettingsPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__phone = new ObservedPropertySimplePU('138****8888', this, "phone");
        this.__showLogoutDialog = new ObservedPropertySimplePU(false, this, "showLogoutDialog");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SettingsPage_Params) {
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.showLogoutDialog !== undefined) {
            this.showLogoutDialog = params.showLogoutDialog;
        }
    }
    updateStateVars(params: SettingsPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__showLogoutDialog.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__phone.aboutToBeDeleted();
        this.__showLogoutDialog.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __phone: ObservedPropertySimplePU<string>;
    get phone() {
        return this.__phone.get();
    }
    set phone(newValue: string) {
        this.__phone.set(newValue);
    }
    private __showLogoutDialog: ObservedPropertySimplePU<boolean>;
    get showLogoutDialog() {
        return this.__showLogoutDialog.get();
    }
    set showLogoutDialog(newValue: boolean) {
        this.__showLogoutDialog.set(newValue);
    }
    aboutToAppear() {
        this.loadUserInfo();
    }
    async loadUserInfo() {
        try {
            const res = await userApi.getProfile();
            if (res.code === 200 && res.data) {
                const user: User = res.data;
                this.phone = user.phone.substring(0, 3) + '****' + user.phone.substring(7);
            }
        }
        catch (error) {
            console.error('Load user info error:', error);
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create();
            Stack.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(27:5)", "entry");
            Stack.width('100%');
            Stack.height('100%');
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(28:7)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(30:9)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(31:11)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('账号设置');
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(34:11)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(36:11)", "entry");
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(41:9)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(42:11)", "entry");
            Column.width('100%');
            Column.padding({ bottom: 24 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 设置项
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(44:13)", "entry");
            // 设置项
            Column.backgroundColor('#FFFFFF');
            // 设置项
            Column.borderRadius(12);
            // 设置项
            Column.margin({ left: 12, right: 12, top: 16, bottom: 12 });
            // 设置项
            Column.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
        }, Column);
        this.SettingRow.bind(this)('手机号', this.phone, 'pages/profile/ChangePhonePage');
        this.SettingRow.bind(this)('修改密码', '******', 'pages/profile/ChangePasswordPage');
        // 设置项
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 退出登录
            Text.create('退出登录');
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(53:13)", "entry");
            // 退出登录
            Text.width('100%');
            // 退出登录
            Text.height(50);
            // 退出登录
            Text.textAlign(TextAlign.Center);
            // 退出登录
            Text.fontSize(15);
            // 退出登录
            Text.fontColor('#E74C3C');
            // 退出登录
            Text.backgroundColor('#FFFFFF');
            // 退出登录
            Text.borderRadius(12);
            // 退出登录
            Text.margin({ left: 12, right: 12 });
            // 退出登录
            Text.shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 });
            // 退出登录
            Text.onClick(() => { this.showLogoutDialog = true; });
        }, Text);
        // 退出登录
        Text.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 退出确认弹窗
            if (this.showLogoutDialog) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(71:9)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.position({ x: 0, y: 0 });
                        Column.zIndex(99);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(72:11)", "entry");
                        Column.width('100%');
                        Column.height('100%');
                        Column.backgroundColor('rgba(0,0,0,0.4)');
                        Column.onClick(() => { this.showLogoutDialog = false; });
                    }, Column);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(77:11)", "entry");
                        Column.width('80%');
                        Column.padding(24);
                        Column.backgroundColor('#FFFFFF');
                        Column.borderRadius(16);
                        Column.position({ x: '10%', y: '35%' });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('退出登录');
                        Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(78:13)", "entry");
                        Text.fontSize(17);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                        Text.margin({ bottom: 10 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('确定要退出当前账号吗？');
                        Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(80:13)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#6B7A99');
                        Text.margin({ bottom: 24 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(82:13)", "entry");
                        Row.width('100%');
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('取消');
                        Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(83:15)", "entry");
                        Text.layoutWeight(1);
                        Text.height(44);
                        Text.textAlign(TextAlign.Center);
                        Text.fontSize(15);
                        Text.fontColor('#6B7A99');
                        Text.backgroundColor('#F4F6FA');
                        Text.borderRadius(8);
                        Text.onClick(() => { this.showLogoutDialog = false; });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('退出');
                        Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(88:15)", "entry");
                        Text.layoutWeight(1);
                        Text.height(44);
                        Text.textAlign(TextAlign.Center);
                        Text.fontSize(15);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor('#E74C3C');
                        Text.borderRadius(8);
                        Text.margin({ left: 12 });
                        Text.onClick(() => {
                            this.showLogoutDialog = false;
                            router.replaceUrl({ url: 'pages/LoginPage' });
                        });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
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
    SettingRow(label: string, value: string, route: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(115:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 16, bottom: 16 });
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
            Row.alignItems(VerticalAlign.Center);
            Row.onClick(() => { router.pushUrl({ url: route }); });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(116:7)", "entry");
            Text.fontSize(15);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(118:7)", "entry");
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
            Text.margin({ right: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('›');
            Text.debugLine("entry/src/main/ets/pages/profile/SettingsPage.ets(120:7)", "entry");
            Text.fontSize(18);
            Text.fontColor('#C0C8D8');
        }, Text);
        Text.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "SettingsPage";
    }
}
registerNamedRoute(() => new SettingsPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/SettingsPage", pageFullPath: "entry/src/main/ets/pages/profile/SettingsPage", integratedHsp: "false", moduleType: "followWithHap" });
