if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface RegisterPage_Params {
    phone?: string;
    password?: string;
    confirmPwd?: string;
    verifyCode?: string;
    nickname?: string;
    countdown?: number;
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
class RegisterPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__phone = new ObservedPropertySimplePU('', this, "phone");
        this.__password = new ObservedPropertySimplePU('', this, "password");
        this.__confirmPwd = new ObservedPropertySimplePU('', this, "confirmPwd");
        this.__verifyCode = new ObservedPropertySimplePU('', this, "verifyCode");
        this.__nickname = new ObservedPropertySimplePU('', this, "nickname");
        this.__countdown = new ObservedPropertySimplePU(0, this, "countdown");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: RegisterPage_Params) {
        if (params.phone !== undefined) {
            this.phone = params.phone;
        }
        if (params.password !== undefined) {
            this.password = params.password;
        }
        if (params.confirmPwd !== undefined) {
            this.confirmPwd = params.confirmPwd;
        }
        if (params.verifyCode !== undefined) {
            this.verifyCode = params.verifyCode;
        }
        if (params.nickname !== undefined) {
            this.nickname = params.nickname;
        }
        if (params.countdown !== undefined) {
            this.countdown = params.countdown;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: RegisterPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__phone.purgeDependencyOnElmtId(rmElmtId);
        this.__password.purgeDependencyOnElmtId(rmElmtId);
        this.__confirmPwd.purgeDependencyOnElmtId(rmElmtId);
        this.__verifyCode.purgeDependencyOnElmtId(rmElmtId);
        this.__nickname.purgeDependencyOnElmtId(rmElmtId);
        this.__countdown.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__phone.aboutToBeDeleted();
        this.__password.aboutToBeDeleted();
        this.__confirmPwd.aboutToBeDeleted();
        this.__verifyCode.aboutToBeDeleted();
        this.__nickname.aboutToBeDeleted();
        this.__countdown.aboutToBeDeleted();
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
    private __password: ObservedPropertySimplePU<string>;
    get password() {
        return this.__password.get();
    }
    set password(newValue: string) {
        this.__password.set(newValue);
    }
    private __confirmPwd: ObservedPropertySimplePU<string>;
    get confirmPwd() {
        return this.__confirmPwd.get();
    }
    set confirmPwd(newValue: string) {
        this.__confirmPwd.set(newValue);
    }
    private __verifyCode: ObservedPropertySimplePU<string>;
    get verifyCode() {
        return this.__verifyCode.get();
    }
    set verifyCode(newValue: string) {
        this.__verifyCode.set(newValue);
    }
    private __nickname: ObservedPropertySimplePU<string>;
    get nickname() {
        return this.__nickname.get();
    }
    set nickname(newValue: string) {
        this.__nickname.set(newValue);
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
            const res = await userApi.sendCode(this.phone, 'register');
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
    async handleRegister() {
        // 表单验证
        if (!this.nickname) {
            promptAction.showToast({ message: '请输入昵称', duration: 2000 });
            return;
        }
        if (!this.phone) {
            promptAction.showToast({ message: '请输入手机号', duration: 2000 });
            return;
        }
        if (!this.password || this.password.length < 6) {
            promptAction.showToast({ message: '密码至少6位', duration: 2000 });
            return;
        }
        if (this.password !== this.confirmPwd) {
            promptAction.showToast({ message: '两次密码输入不一致', duration: 2000 });
            return;
        }
        this.isLoading = true;
        try {
            const res = await userApi.register(this.phone, this.password, this.nickname);
            if (res.code === 200 && res.data) {
                // 保存用户信息
                AppStorage.setOrCreate('user', res.data.user);
                promptAction.showToast({ message: '注册成功', duration: 2000 });
                router.replaceUrl({ url: 'pages/MainPage' });
            }
            else {
                promptAction.showToast({ message: res.message || '注册失败', duration: 2000 });
            }
        }
        catch (error) {
            console.error('Register error:', error);
            promptAction.showToast({ message: '网络错误，请稍后重试', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RegisterPage.ets(87:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#FFFFFF');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RegisterPage.ets(88:7)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/RegisterPage.ets(89:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('注册账号');
            Text.debugLine("entry/src/main/ets/pages/RegisterPage.ets(93:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/RegisterPage.ets(95:9)", "entry");
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/RegisterPage.ets(100:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RegisterPage.ets(101:9)", "entry");
            Column.padding(24);
        }, Column);
        this.InputItem.bind(this)('昵称', '请输入昵称', this.nickname, false, (v: string) => { this.nickname = v; });
        this.InputItem.bind(this)('手机号', '请输入手机号', this.phone, false, (v: string) => { this.phone = v; });
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RegisterPage.ets(105:11)", "entry");
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('验证码');
            Text.debugLine("entry/src/main/ets/pages/RegisterPage.ets(106:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/RegisterPage.ets(108:13)", "entry");
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: '请输入验证码', text: this.verifyCode });
            TextInput.debugLine("entry/src/main/ets/pages/RegisterPage.ets(109:15)", "entry");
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
            Text.debugLine("entry/src/main/ets/pages/RegisterPage.ets(114:15)", "entry");
            Text.fontSize(13);
            Text.fontColor(this.countdown > 0 ? '#A0ABBE' : '#1E6FFF');
            Text.margin({ left: 12 });
            Text.onClick(() => { if (this.countdown === 0)
                this.sendVerifyCode(); });
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
        this.InputItem.bind(this)('密码', '请设置密码（6位以上）', this.password, true, (v: string) => { this.password = v; });
        this.InputItem.bind(this)('确认密码', '请再次输入密码', this.confirmPwd, true, (v: string) => { this.confirmPwd = v; });
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isLoading ? '注册中...' : '注 册');
            Button.debugLine("entry/src/main/ets/pages/RegisterPage.ets(126:11)", "entry");
            Button.width('100%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF');
            Button.borderRadius(10);
            Button.margin({ top: 12 });
            Button.enabled(!this.isLoading);
            Button.onClick(() => this.handleRegister());
        }, Button);
        Button.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    InputItem(label: string, placeholder: string, value: string, isPwd: boolean, onChange: (v: string) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/RegisterPage.ets(144:5)", "entry");
            Column.margin({ bottom: 14 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/RegisterPage.ets(145:7)", "entry");
            Text.fontSize(13);
            Text.fontColor('#6B7A99');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            TextInput.create({ placeholder: placeholder, text: value });
            TextInput.debugLine("entry/src/main/ets/pages/RegisterPage.ets(147:7)", "entry");
            TextInput.width('100%');
            TextInput.height(48);
            TextInput.fontSize(15);
            TextInput.fontColor('#1A1A2E');
            TextInput.placeholderColor('#A0ABBE');
            TextInput.backgroundColor('#F4F6FA');
            TextInput.borderRadius(10);
            TextInput.type(isPwd ? InputType.Password : InputType.Normal);
            TextInput.onChange(onChange);
        }, TextInput);
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "RegisterPage";
    }
}
registerNamedRoute(() => new RegisterPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/RegisterPage", pageFullPath: "entry/src/main/ets/pages/RegisterPage", integratedHsp: "false", moduleType: "followWithHap" });
