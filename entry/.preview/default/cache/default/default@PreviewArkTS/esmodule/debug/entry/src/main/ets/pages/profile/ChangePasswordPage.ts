if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChangePasswordPage_Params {
    oldPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
class ChangePasswordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__oldPassword = new ObservedPropertySimplePU('', this, "oldPassword");
        this.__newPassword = new ObservedPropertySimplePU('', this, "newPassword");
        this.__confirmPassword = new ObservedPropertySimplePU('', this, "confirmPassword");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChangePasswordPage_Params) {
        if (params.oldPassword !== undefined) {
            this.oldPassword = params.oldPassword;
        }
        if (params.newPassword !== undefined) {
            this.newPassword = params.newPassword;
        }
        if (params.confirmPassword !== undefined) {
            this.confirmPassword = params.confirmPassword;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: ChangePasswordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__oldPassword.purgeDependencyOnElmtId(rmElmtId);
        this.__newPassword.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmPassword.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__oldPassword.aboutToBeDeleted();
        this.__newPassword.aboutToBeDeleted();
        this.__confirmPassword.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __oldPassword: ObservedPropertySimplePU<string>;
    get oldPassword() {
        return this.__oldPassword.get();
    }
    set oldPassword(newValue: string) {
        this.__oldPassword.set(newValue);
    }
    private __newPassword: ObservedPropertySimplePU<string>;
    get newPassword() {
        return this.__newPassword.get();
    }
    set newPassword(newValue: string) {
        this.__newPassword.set(newValue);
    }
    private __confirmPassword: ObservedPropertySimplePU<string>;
    get confirmPassword() {
        return this.__confirmPassword.get();
    }
    set confirmPassword(newValue: string) {
        this.__confirmPassword.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    async changePassword() {
        if (!this.oldPassword.trim()) {
            promptAction.showToast({ message: '请输入原密码', duration: 2000 });
            return;
        }
        if (!this.newPassword.trim()) {
            promptAction.showToast({ message: '请输入新密码', duration: 2000 });
            return;
        }
        if (this.newPassword.length < 6) {
            promptAction.showToast({ message: '新密码至少6位', duration: 2000 });
            return;
        }
        if (this.newPassword !== this.confirmPassword) {
            promptAction.showToast({ message: '两次输入的密码不一致', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.changePassword(this.oldPassword, this.newPassword);
            if (res.code === 200) {
                promptAction.showToast({ message: '密码修改成功', duration: 2000 });
                router.back();
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '修改失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Change password error:', error);
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(52:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(54:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(55:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('修改密码');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(58:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isLoading ? '保存中...' : '保存');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(61:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.canSave() ? '#1E6FFF' : '#A0ABBE');
            Text.padding(16);
            Text.enabled(this.canSave() && !this.isLoading);
            Text.onClick(() => this.changePassword());
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(70:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(71:9)", "entry");
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(72:11)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(12);
            Column.margin({ top: 16 });
        }, Column);
        this.PasswordItem.bind(this)('原密码', this.oldPassword, '请输入原密码', (v: string) => { this.oldPassword = v; });
        this.PasswordItem.bind(this)('新密码', this.newPassword, '请输入新密码（至少6位）', (v: string) => { this.newPassword = v; });
        this.PasswordItem.bind(this)('确认密码', this.confirmPassword, '请再次输入新密码', (v: string) => { this.confirmPassword = v; });
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    canSave(): boolean {
        return !!this.oldPassword && !!this.newPassword && !!this.confirmPassword;
    }
    PasswordItem(label: string, value: string, placeholder: string, onChange: (v: string) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(98:5)", "entry");
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(99:7)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: placeholder, text: value });
            TextInput.debugLine("entry/src/main/ets/pages/profile/ChangePasswordPage.ets(101:7)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.type(InputType.Password);
            TextInput.onChange(onChange);
        }, TextInput);
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ChangePasswordPage";
    }
}
registerNamedRoute(() => new ChangePasswordPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/ChangePasswordPage", pageFullPath: "entry/src/main/ets/pages/profile/ChangePasswordPage", integratedHsp: "false", moduleType: "followWithHap" });
