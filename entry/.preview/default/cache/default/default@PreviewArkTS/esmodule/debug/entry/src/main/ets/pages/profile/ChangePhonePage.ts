if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChangePhonePage_Params {
    currentPhone?: string;
    newPhone?: string;
    verifyCode?: string;
    countdown?: number;
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
class ChangePhonePage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentPhone = new ObservedPropertySimplePU('', this, "currentPhone");
        this.__newPhone = new ObservedPropertySimplePU('', this, "newPhone");
        this.__verifyCode = new ObservedPropertySimplePU('', this, "verifyCode");
        this.__countdown = new ObservedPropertySimplePU(0, this, "countdown");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChangePhonePage_Params) {
        if (params.currentPhone !== undefined) {
            this.currentPhone = params.currentPhone;
        }
        if (params.newPhone !== undefined) {
            this.newPhone = params.newPhone;
        }
        if (params.verifyCode !== undefined) {
            this.verifyCode = params.verifyCode;
        }
        if (params.countdown !== undefined) {
            this.countdown = params.countdown;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: ChangePhonePage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentPhone.purgeDependencyOnElmtId(rmElmtId);
        this.__newPhone.purgeDependencyOnElmtId(rmElmtId);
        this.__verifyCode.purgeDependencyOnElmtId(rmElmtId);
        this.__countdown.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentPhone.aboutToBeDeleted();
        this.__newPhone.aboutToBeDeleted();
        this.__verifyCode.aboutToBeDeleted();
        this.__countdown.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentPhone: ObservedPropertySimplePU<string>;
    get currentPhone() {
        return this.__currentPhone.get();
    }
    set currentPhone(newValue: string) {
        this.__currentPhone.set(newValue);
    }
    private __newPhone: ObservedPropertySimplePU<string>;
    get newPhone() {
        return this.__newPhone.get();
    }
    set newPhone(newValue: string) {
        this.__newPhone.set(newValue);
    }
    private __verifyCode: ObservedPropertySimplePU<string>;
    get verifyCode() {
        return this.__verifyCode.get();
    }
    set verifyCode(newValue: string) {
        this.__verifyCode.set(newValue);
    }
    private __countdown: ObservedPropertySimplePU<number>;
    get countdown() {
        return this.__countdown.get();
    }
    set countdown(newValue: number) {
        this.__countdown.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    aboutToAppear() {
        this.loadCurrentPhone();
    }
    async loadCurrentPhone() {
        try {
            const res = await userApi.getProfile();
            if (res.code === 200 && res.data) {
                this.currentPhone = res.data.phone.substring(0, 3) + '****' + res.data.phone.substring(7);
            }
        }
        catch (error) {
            console.error('Load profile error:', error);
        }
    }
    startCountdown() {
        this.countdown = 60;
        const timer = setInterval(() => {
            this.countdown--;
            if (this.countdown <= 0)
                clearInterval(timer);
        }, 1000);
    }
    async sendVerifyCode() {
        if (!this.newPhone.trim()) {
            promptAction.showToast({ message: '请输入新手机号', duration: 2000 });
            return;
        }
        try {
            const res = await userApi.sendCode(this.newPhone, 'change_phone');
            if (res.code === 200) {
                this.startCountdown();
                promptAction.showToast({ message: '验证码已发送', duration: 2000 });
            }
            else {
                promptAction.showToast({ message: res.message || '发送失败', duration: 2000 });
            }
        }
        catch (error) {
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
    }
    async changePhone() {
        if (!this.newPhone.trim()) {
            promptAction.showToast({ message: '请输入新手机号', duration: 2000 });
            return;
        }
        if (!this.verifyCode.trim()) {
            promptAction.showToast({ message: '请输入验证码', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            // TODO: 调用更换手机号API
            // const res = await userApi.changePhone(this.newPhone, this.verifyCode)
            // if (res.code === 200) {
            promptAction.showToast({ message: '手机号更换成功', duration: 2000 });
            router.back();
            // } else {
            //   promptAction.showToast({ message: res.message || '更换失败', duration: 2000 })
            // }
        }
        catch (error) {
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(84:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(86:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(87:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('更换手机号');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(90:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(93:9)", "entry");
            Blank.width(52);
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(98:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(99:9)", "entry");
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 当前手机号
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(101:11)", "entry");
            // 当前手机号
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('当前手机号');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(102:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.currentPhone || '加载中...');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(104:13)", "entry");
            Text.width('100%');
            Text.height(48);
            Text.fontSize(15);
            Text.fontColor('#A0ABBE');
            Text.backgroundColor('#F4F6FA');
            Text.borderRadius(10);
            Text.padding({ left: 16 });
            Text.textAlign(TextAlign.Start);
            Text.align(Alignment.Center);
        }, Text);
        Text.pop();
        // 当前手机号
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 新手机号
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(115:11)", "entry");
            // 新手机号
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('新手机号');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(116:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入新手机号', text: this.newPhone });
            TextInput.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(118:13)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.onChange((v: string) => { this.newPhone = v; });
        }, TextInput);
        // 新手机号
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 验证码
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(127:11)", "entry");
            // 验证码
            Column.margin({ bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证码');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(128:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(130:13)", "entry");
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入验证码', text: this.verifyCode });
            TextInput.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(131:15)", "entry");
            TextInput.layoutWeight(1);
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.onChange((v: string) => { this.verifyCode = v; });
        }, TextInput);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.countdown > 0 ? `${this.countdown}s` : '获取验证码');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(136:15)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.countdown > 0 ? '#A0ABBE' : '#1E6FFF');
            Text.margin({ left: 12 });
            Text.onClick(() => { if (this.countdown === 0)
                this.sendVerifyCode(); });
        }, Text);
        Text.pop();
        Row.pop();
        // 验证码
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isLoading ? '更换中...' : '确认更换');
            Button.debugLine("entry/src/main/ets/pages/profile/ChangePhonePage.ets(145:11)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF');
            Button.borderRadius(10);
            Button.enabled(!this.isLoading);
            Button.onClick(() => this.changePhone());
        }, Button);
        Button.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ChangePhonePage";
    }
}
registerNamedRoute(() => new ChangePhonePage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/ChangePhonePage", pageFullPath: "entry/src/main/ets/pages/profile/ChangePhonePage", integratedHsp: "false", moduleType: "followWithHap" });
