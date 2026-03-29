if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface EditProfilePage_Params {
    nickname?: string;
    phone?: string;
    isLoading?: boolean;
    isSaving?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { User } from "@normalized:N&&&entry/src/main/ets/api/index&";
class EditProfilePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__nickname = new ObservedPropertySimplePU('', this, "nickname");
        this.__phone = new ObservedPropertySimplePU('', this, "phone");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__isSaving = new ObservedPropertySimplePU(false, this, "isSaving");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: EditProfilePage_Params) {
        if (params.nickname !== undefined) {
            this.nickname = params.nickname;
        }
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.isSaving !== undefined) {
            this.isSaving = params.isSaving;
        }
    }
    updateStateVars(params: EditProfilePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__isSaving.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__nickname.aboutToBeDeleted();
        this.__phone.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__isSaving.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __nickname: ObservedPropertySimplePU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
    }
    private __phone: ObservedPropertySimplePU<string>;
    get phone() {
        return this.__phone.get();
    }
    set phone(newValue: string) {
        this.__phone.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __isSaving: ObservedPropertySimplePU<boolean>;
    get isSaving() {
        return this.__isSaving.get();
    }
    set isSaving(newValue: boolean) {
        this.__isSaving.set(newValue);
    }
    aboutToAppear() {
        this.loadUserInfo();
    }
    loadUserInfo() {
        const user: User | undefined = AppStorage.get('user');
        if (user) {
            this.nickname = user.nickname || '';
            this.phone = user.phone || '';
        }
        else {
            // 未登录，跳转到登录页
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
    }
    async saveProfile() {
        if (!this.nickname.trim()) {
            promptAction.showToast({ message: '请输入昵称', duration: 2000 });
            return;
        }
        this.isSaving = true;
        try {
            const res = await userApi.updateProfile({ nickname: this.nickname.trim() });
            if (res.code === 200 && res.data) {
                // 更新本地存储
                AppStorage.setOrCreate('user', res.data);
                promptAction.showToast({ message: '保存成功', duration: 2000 });
                router.back();
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '保存失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Save profile error:', error);
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isSaving = false;
        }
    }
    getAvatarText(): string {
        return this.nickname ? this.nickname.charAt(0) : '?';
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(61:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(63:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(64:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('编辑资料');
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(67:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isSaving ? '保存中...' : '保存');
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(70:9)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.nickname ? '#1E6FFF' : '#A0ABBE');
            Text.padding(16);
            Text.enabled(!this.isSaving && !!this.nickname);
            Text.onClick(() => this.saveProfile());
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(79:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(80:9)", "entry");
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 头像
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(82:11)", "entry");
            // 头像
            Column.margin({ top: 24, bottom: 32 });
            // 头像
            Column.onClick(() => {
                promptAction.showToast({ message: '功能开发中', duration: 2000 });
            });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText());
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(83:13)", "entry");
            Text.width(80);
            Text.height(80);
            Text.borderRadius(40);
            Text.backgroundColor('#1E6FFF');
            Text.fontColor('#FFFFFF');
            Text.fontSize(32);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('点击更换头像');
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(88:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 12 });
        }, Text);
        Text.pop();
        // 头像
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 表单
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(98:11)", "entry");
            // 表单
            Column.width('100%');
            // 表单
            Column.padding(16);
            // 表单
            Column.backgroundColor('#FFFFFF');
            // 表单
            Column.borderRadius(12);
        }, Column);
        this.FormItem.bind(this)('昵称', this.nickname, '请输入昵称', (v: string) => { this.nickname = v; });
        this.FormItem.bind(this)('手机号', this.phone, '', (v: string) => { }, true);
        // 表单
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    FormItem(label: string, value: string, placeholder: string, onChange: (v: string) => void, readonly: boolean = false, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(118:5)", "entry");
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(119:7)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: placeholder, text: value });
            TextInput.debugLine("entry/src/main/ets/pages/profile/EditProfilePage.ets(121:7)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor(readonly ? '#A0ABBE' : '#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.enabled(!readonly);
            TextInput.onChange(onChange);
        }, TextInput);
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "EditProfilePage";
    }
}
registerNamedRoute(() => new EditProfilePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/EditProfilePage", pageFullPath: "entry/src/main/ets/pages/profile/EditProfilePage", integratedHsp: "false", moduleType: "followWithHap" });
