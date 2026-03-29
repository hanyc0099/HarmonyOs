if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ForgotPasswordPage_Params {
    phone?: string;
    verifyCode?: string;
    newPassword?: string;
    confirmPassword?: string;
    countdown?: number;
    step?: number;
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
class ForgotPasswordPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__phone = new ObservedPropertySimplePU('', this, "phone");
        this.__verifyCode = new ObservedPropertySimplePU('', this, "verifyCode");
        this.__newPassword = new ObservedPropertySimplePU('', this, "newPassword");
        this.__confirmPassword = new ObservedPropertySimplePU('', this, "confirmPassword");
        this.__countdown = new ObservedPropertySimplePU(0, this, "countdown");
        this.__step = new ObservedPropertySimplePU(1 // 1: 验证手机号, 2: 设置新密码
        , this, "step");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ForgotPasswordPage_Params) {
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.verifyCode !== undefined) {
            this.verifyCode = params.verifyCode;
        }
        if (params.newPassword !== undefined) {
            this.newPassword = params.newPassword;
        }
        if (params.confirmPassword !== undefined) {
            this.confirmPassword = params.confirmPassword;
        }
        if (params.countdown !== undefined) {
            this.countdown = params.countdown;
        }
        if (params.step !== undefined) {
            this.step = params.step;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: ForgotPasswordPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__verifyCode.purgeDependencyOnElmtId(rmElmtId);
        this.__newPassword.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmPassword.purgeDependencyOnElmtId(rmElmtId);
        this.__countdown.purgeDependencyOnElmtId(rmElmtId);
        this.__step.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__phone.aboutToBeDeleted();
        this.__verifyCode.aboutToBeDeleted();
        this.__newPassword.aboutToBeDeleted();
        this.__confirmPassword.aboutToBeDeleted();
        this.__countdown.aboutToBeDeleted();
        this.__step.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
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
    private __verifyCode: ObservedPropertySimplePU<string>;
    get verifyCode() {
        return this.__verifyCode.get();
    }
    set verifyCode(newValue: string) {
        this.__verifyCode.set(newValue);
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
    private __countdown: ObservedPropertySimplePU<number>;
    get countdown() {
        return this.__countdown.get();
    }
    set countdown(newValue: number) {
        this.__countdown.set(newValue);
    }
    private __step: ObservedPropertySimplePU<number>; // 1: 验证手机号, 2: 设置新密码
    get step() {
        return this.__step.get();
    }
    set step(newValue: number) {
        this.__step.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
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
        if (!this.phone.trim()) {
            promptAction.showToast({ message: '请输入手机号', duration: 2000 });
            return;
        }
        try {
            const res = await userApi.sendCode(this.phone, 'reset_password');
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
    async verifyPhone() {
        if (!this.phone.trim()) {
            promptAction.showToast({ message: '请输入手机号', duration: 2000 });
            return;
        }
        if (!this.verifyCode.trim()) {
            promptAction.showToast({ message: '请输入验证码', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.verifyCode(this.phone, this.verifyCode);
            if (res.code === 200) {
                this.step = 2;
                promptAction.showToast({ message: '验证成功', duration: 2000 });
            }
            else {
                promptAction.showToast({ message: res.message || '验证失败', duration: 2000 });
            }
        }
        catch (error) {
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    async resetPassword() {
        if (!this.newPassword || this.newPassword.length < 6) {
            promptAction.showToast({ message: '密码至少6位', duration: 2000 });
            return;
        }
        if (this.newPassword !== this.confirmPassword) {
            promptAction.showToast({ message: '两次密码输入不一致', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.resetPassword(this.phone, this.verifyCode, this.newPassword);
            if (res.code === 200) {
                promptAction.showToast({ message: '密码重置成功', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '重置失败', duration: 2000 });
            }
        }
        catch (error) {
            promptAction.showToast({ message: '网络错误', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    StepIndicator(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(97:5)", "entry");
            Row.margin({ top: 24, bottom: 32 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(98:7)", "entry");
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('1');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(99:9)", "entry");
            Text.width(28);
            Text.height(28);
            Text.borderRadius(14);
            Text.backgroundColor(this.step >= 1 ? '#1E6FFF' : '#F4F6FA');
            Text.fontColor(this.step >= 1 ? '#FFFFFF' : '#A0ABBE');
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证手机');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(105:9)", "entry");
            Text.fontSize(11);
            Text.fontColor(this.step >= 1 ? '#1E6FFF' : '#A0ABBE');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(111:7)", "entry");
            Row.width(40);
            Row.height(2);
            Row.backgroundColor(this.step >= 2 ? '#1E6FFF' : '#F4F6FA');
            Row.margin({ left: 8, right: 8 });
        }, Row);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(116:7)", "entry");
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('2');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(117:9)", "entry");
            Text.width(28);
            Text.height(28);
            Text.borderRadius(14);
            Text.backgroundColor(this.step >= 2 ? '#1E6FFF' : '#F4F6FA');
            Text.fontColor(this.step >= 2 ? '#FFFFFF' : '#A0ABBE');
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('重置密码');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(123:9)", "entry");
            Text.fontSize(11);
            Text.fontColor(this.step >= 2 ? '#1E6FFF' : '#A0ABBE');
            Text.margin({ top: 6 });
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    Step1Content(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(134:5)", "entry");
            Column.width('100%');
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 手机号
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(136:7)", "entry");
            // 手机号
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('手机号');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(137:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入手机号', text: this.phone });
            TextInput.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(139:9)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.onChange((v: string) => { this.phone = v; });
        }, TextInput);
        // 手机号
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 验证码
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(148:7)", "entry");
            // 验证码
            Column.margin({ bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证码');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(149:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(151:9)", "entry");
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入验证码', text: this.verifyCode });
            TextInput.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(152:11)", "entry");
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
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(157:11)", "entry");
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
            Button.createWithLabel(this.isLoading ? '验证中...' : '下一步');
            Button.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(166:7)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF');
            Button.borderRadius(10);
            Button.enabled(!this.isLoading);
            Button.onClick(() => this.verifyPhone());
        }, Button);
        Button.pop();
        Column.pop();
    }
    Step2Content(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(180:5)", "entry");
            Column.width('100%');
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 新密码
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(182:7)", "entry");
            // 新密码
            Column.margin({ bottom: 16 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('新密码');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(183:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请设置新密码（6位以上）', text: this.newPassword });
            TextInput.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(185:9)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.type(InputType.Password);
            TextInput.onChange((v: string) => { this.newPassword = v; });
        }, TextInput);
        // 新密码
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 确认密码
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(195:7)", "entry");
            // 确认密码
            Column.margin({ bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('确认密码');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(196:9)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请再次输入新密码', text: this.confirmPassword });
            TextInput.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(198:9)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.type(InputType.Password);
            TextInput.onChange((v: string) => { this.confirmPassword = v; });
        }, TextInput);
        // 确认密码
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isLoading ? '重置中...' : '重置密码');
            Button.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(207:7)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF');
            Button.borderRadius(10);
            Button.enabled(!this.isLoading);
            Button.onClick(() => this.resetPassword());
        }, Button);
        Button.pop();
        Column.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(220:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#FFFFFF');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(222:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(223:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('找回密码');
            Text.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(226:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/ForgotPasswordPage.ets(229:9)", "entry");
            Blank.width(52);
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.StepIndicator.bind(this)();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.step === 1) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.Step1Content.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.Step2Content.bind(this)();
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
        return "ForgotPasswordPage";
    }
}
registerNamedRoute(() => new ForgotPasswordPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/ForgotPasswordPage", pageFullPath: "entry/src/main/ets/pages/ForgotPasswordPage", integratedHsp: "false", moduleType: "followWithHap" });
