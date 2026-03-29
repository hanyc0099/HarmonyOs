if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface LoginPage_Params {
    phone?: string;
    password?: string;
    verifyCode?: string;
    loginType?: string;
    isLoading?: boolean;
    countdown?: number;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
class LoginPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__phone = new ObservedPropertySimplePU('', this, "phone");
        this.__password = new ObservedPropertySimplePU('', this, "password");
        this.__verifyCode = new ObservedPropertySimplePU('', this, "verifyCode");
        this.__loginType = new ObservedPropertySimplePU('password', this, "loginType");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__countdown = new ObservedPropertySimplePU(0, this, "countdown");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: LoginPage_Params) {
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.password !== undefined) {
            this.password = params.password;
        }
        if (params.verifyCode !== undefined) {
            this.verifyCode = params.verifyCode;
        }
        if (params.loginType !== undefined) {
            this.loginType = params.loginType;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.countdown !== undefined) {
            this.countdown = params.countdown;
        }
    }
    updateStateVars(params: LoginPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__password.purgeDependencyOnElmtId(rmElmtId);
        this.__verifyCode.purgeDependencyOnElmtId(rmElmtId);
        this.__loginType.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__countdown.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__phone.aboutToBeDeleted();
        this.__password.aboutToBeDeleted();
        this.__verifyCode.aboutToBeDeleted();
        this.__loginType.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__countdown.aboutToBeDeleted();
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
    private __password: ObservedPropertySimplePU<string>;
    get password() {
        return this.__password.get();
    }
    set password(newValue: string) {
        this.__password.set(newValue);
    }
    private __verifyCode: ObservedPropertySimplePU<string>;
    get verifyCode() {
        return this.__verifyCode.get();
    }
    set verifyCode(newValue: string) {
        this.__verifyCode.set(newValue);
    }
    private __loginType: ObservedPropertySimplePU<string>;
    get loginType() {
        return this.__loginType.get();
    }
    set loginType(newValue: string) {
        this.__loginType.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __countdown: ObservedPropertySimplePU<number>;
    get countdown() {
        return this.__countdown.get();
    }
    set countdown(newValue: number) {
        this.__countdown.set(newValue);
    }
    aboutToAppear() {
        // 检查是否已登录
        const token: string | undefined = AppStorage.get('token');
        if (token && token.length > 0) {
            // 已登录，跳转到首页
            router.replaceUrl({ url: 'pages/home/HomePage' });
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
        if (!this.phone.trim()) {
            promptAction.showToast({ message: '请输入手机号', duration: 2000 });
            return;
        }
        try {
            const res = await userApi.sendCode(this.phone, 'login');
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
    async handleLogin() {
        if (!this.phone) {
            promptAction.showToast({ message: '请输入手机号', duration: 2000 });
            return;
        }
        if (this.loginType === 'password' && !this.password) {
            promptAction.showToast({ message: '请输入密码', duration: 2000 });
            return;
        }
        if (this.loginType === 'sms' && !this.verifyCode) {
            promptAction.showToast({ message: '请输入验证码', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.login(this.phone, this.password);
            if (res.code === 200 && res.data) {
                AppStorage.setOrCreate('user', res.data.user);
                promptAction.showToast({ message: '登录成功', duration: 2000 });
                router.replaceUrl({ url: 'pages/MainPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '登录失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Login error:', error);
            promptAction.showToast({ message: '网络错误，请稍后重试', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(88:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(89:7)", "entry");
            Column.width('100%');
            Column.padding({ top: 72, bottom: 48 });
            Column.backgroundColor('#1E6FFF');
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('文阅');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(90:9)", "entry");
            Text.fontSize(36);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#FFFFFF');
            Text.letterSpacing(4);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('发现好书，遇见书友');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(95:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('rgba(255,255,255,0.75)');
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(105:7)", "entry");
            Column.width('100%');
            Column.padding(24);
            Column.margin({ top: -20 });
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius({ topLeft: 20, topRight: 20 });
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/LoginPage.ets(106:9)", "entry");
            Row.margin({ bottom: 24 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('密码登录');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(107:11)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.loginType === 'password' ? '#1A1A2E' : '#A0ABBE');
            Text.fontWeight(this.loginType === 'password' ? FontWeight.Bold : FontWeight.Normal);
            Text.border({ width: { bottom: 2 }, color: this.loginType === 'password' ? '#1E6FFF' : 'transparent' });
            Text.padding({ bottom: 8, right: 16 });
            Text.onClick(() => { this.loginType = 'password'; });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证码登录');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(114:11)", "entry");
            Text.fontSize(15);
            Text.fontColor(this.loginType === 'sms' ? '#1A1A2E' : '#A0ABBE');
            Text.fontWeight(this.loginType === 'sms' ? FontWeight.Bold : FontWeight.Normal);
            Text.border({ width: { bottom: 2 }, color: this.loginType === 'sms' ? '#1E6FFF' : 'transparent' });
            Text.padding({ bottom: 8, left: 16 });
            Text.onClick(() => { this.loginType = 'sms'; });
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(124:9)", "entry");
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('手机号');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(125:11)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入手机号', text: this.phone });
            TextInput.debugLine("entry/src/main/ets/pages/LoginPage.ets(127:11)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.onChange((v: string) => { this.phone = v; });
        }, TextInput);
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.loginType === 'password') {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(136:11)", "entry");
                        Column.margin({ bottom: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('密码');
                        Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(137:13)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#6B7A99');
                        Text.alignSelf(ItemAlign.Start);
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '请输入密码', text: this.password });
                        TextInput.debugLine("entry/src/main/ets/pages/LoginPage.ets(139:13)", "entry");
                        TextInput.width('100%');
                        TextInput.height(48);
                        TextInput.fontSize(15);
                        TextInput.fontColor('#1A1A2E');
                        TextInput.placeholderColor('#A0ABBE');
                        TextInput.backgroundColor('#F4F6FA');
                        TextInput.borderRadius(10);
                        TextInput.type(InputType.Password);
                        TextInput.onChange((v: string) => { this.password = v; });
                    }, TextInput);
                    Column.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('忘记密码？');
                        Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(148:11)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#1E6FFF');
                        Text.alignSelf(ItemAlign.End);
                        Text.margin({ bottom: 24 });
                        Text.onClick(() => { router.pushUrl({ url: 'pages/ForgotPasswordPage' }); });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/LoginPage.ets(154:11)", "entry");
                        Column.margin({ bottom: 24 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('验证码');
                        Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(155:13)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#6B7A99');
                        Text.alignSelf(ItemAlign.Start);
                        Text.margin({ bottom: 8 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/LoginPage.ets(157:13)", "entry");
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '请输入验证码', text: this.verifyCode });
                        TextInput.debugLine("entry/src/main/ets/pages/LoginPage.ets(158:15)", "entry");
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
                        Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(163:15)", "entry");
                        Text.fontSize(13);
                        Text.fontColor(this.countdown > 0 ? '#A0ABBE' : '#1E6FFF');
                        Text.margin({ left: 12 });
                        Text.onClick(() => { if (this.countdown === 0)
                            this.sendVerifyCode(); });
                    }, Text);
                    Text.pop();
                    Row.pop();
                    Column.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isLoading ? '登录中...' : '登 录');
            Button.debugLine("entry/src/main/ets/pages/LoginPage.ets(173:9)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF');
            Button.borderRadius(10);
            Button.enabled(!this.isLoading);
            Button.onClick(() => this.handleLogin());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/LoginPage.ets(181:9)", "entry");
            Row.margin({ top: 20 });
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('还没有账号？');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(182:11)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('立即注册');
            Text.debugLine("entry/src/main/ets/pages/LoginPage.ets(184:11)", "entry");
            Text.fontSize(13);
            Text.fontColor('#1E6FFF');
            Text.onClick(() => { router.pushUrl({ url: 'pages/RegisterPage' }); });
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "LoginPage";
    }
}
registerNamedRoute(() => new LoginPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/LoginPage", pageFullPath: "entry/src/main/ets/pages/LoginPage", integratedHsp: "false", moduleType: "followWithHap" });
