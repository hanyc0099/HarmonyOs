if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface PrivacyPage_Params {
    isPrivate?: boolean;
    allowComment?: boolean;
    allowFollow?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
class PrivacyPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__isPrivate = new ObservedPropertySimplePU(false, this, "isPrivate");
        this.__allowComment = new ObservedPropertySimplePU(true, this, "allowComment");
        this.__allowFollow = new ObservedPropertySimplePU(true, this, "allowFollow");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: PrivacyPage_Params) {
        if (params.isPrivate !== undefined) {
            this.isPrivate = params.isPrivate;
        }
        if (params.allowComment !== undefined) {
            this.allowComment = params.allowComment;
        }
        if (params.allowFollow !== undefined) {
            this.allowFollow = params.allowFollow;
        }
    }
    updateStateVars(params: PrivacyPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__isPrivate.purgeDependencyOnElmtId(rmElmtId);
        this.__allowComment.purgeDependencyOnElmtId(rmElmtId);
        this.__allowFollow.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__isPrivate.aboutToBeDeleted();
        this.__allowComment.aboutToBeDeleted();
        this.__allowFollow.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __isPrivate: ObservedPropertySimplePU<boolean>;
    get isPrivate() {
        return this.__isPrivate.get();
    }
    set isPrivate(newValue: boolean) {
        this.__isPrivate.set(newValue);
    }
    private __allowComment: ObservedPropertySimplePU<boolean>;
    get allowComment() {
        return this.__allowComment.get();
    }
    set allowComment(newValue: boolean) {
        this.__allowComment.set(newValue);
    }
    private __allowFollow: ObservedPropertySimplePU<boolean>;
    get allowFollow() {
        return this.__allowFollow.get();
    }
    set allowFollow(newValue: boolean) {
        this.__allowFollow.set(newValue);
    }
    aboutToAppear() {
        // 加载用户隐私设置
        this.loadPrivacySettings();
    }
    async loadPrivacySettings() {
        try {
            // TODO: 调用获取隐私设置API
            // 从本地存储读取
            const isPrivate: boolean | undefined = AppStorage.get('isPrivate');
            if (isPrivate !== undefined) {
                this.isPrivate = isPrivate;
            }
        }
        catch (error) {
            console.error('Load privacy settings error:', error);
        }
    }
    async savePrivacySettings() {
        try {
            // TODO: 调用保存隐私设置API
            AppStorage.setOrCreate('isPrivate', this.isPrivate);
            promptAction.showToast({ message: '设置已保存', duration: 2000 });
        }
        catch (error) {
            console.error('Save privacy settings error:', error);
            promptAction.showToast({ message: '保存失败', duration: 2000 });
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(41:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(43:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(44:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('隐私设置');
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(47:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(50:9)", "entry");
            Blank.width(52);
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(55:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(56:9)", "entry");
            Column.padding(16);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 隐私设置项
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(58:11)", "entry");
            // 隐私设置项
            Column.width('100%');
            // 隐私设置项
            Column.padding(16);
            // 隐私设置项
            Column.backgroundColor('#FFFFFF');
            // 隐私设置项
            Column.borderRadius(12);
            // 隐私设置项
            Column.margin({ top: 16 });
        }, Column);
        this.SettingItem.bind(this)('私密账号', '开启后，只有你批准的用户才能关注你', this.isPrivate, (v: boolean) => {
            this.isPrivate = v;
            this.savePrivacySettings();
        });
        this.SettingItem.bind(this)('允许评论', '开启后，其他用户可以对您的内容评论', this.allowComment, (v: boolean) => {
            this.allowComment = v;
            this.savePrivacySettings();
        });
        this.SettingItem.bind(this)('允许关注', '开启后，其他用户可以关注您', this.allowFollow, (v: boolean) => {
            this.allowFollow = v;
            this.savePrivacySettings();
        });
        // 隐私设置项
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 隐私说明
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(79:11)", "entry");
            // 隐私说明
            Column.width('100%');
            // 隐私说明
            Column.padding(16);
            // 隐私说明
            Column.backgroundColor('#FFFFFF');
            // 隐私说明
            Column.borderRadius(12);
            // 隐私说明
            Column.margin({ top: 12 });
            // 隐私说明
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('隐私说明');
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(80:13)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.margin({ bottom: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('我们重视您的隐私安全，您的个人信息将严格保密，不会泄露给第三方。');
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(83:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
            Text.lineHeight(20);
        }, Text);
        Text.pop();
        // 隐私说明
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    SettingItem(label: string, desc: string, value: boolean, onChange: (v: boolean) => void, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(105:5)", "entry");
            Row.width('100%');
            Row.padding({ top: 16, bottom: 16 });
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(106:7)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(107:9)", "entry");
            Text.fontSize(15);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(desc);
            Text.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(109:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Toggle.create({ type: ToggleType.Switch, isOn: value });
            Toggle.debugLine("entry/src/main/ets/pages/profile/PrivacyPage.ets(116:7)", "entry");
            Toggle.selectedColor('#1E6FFF');
            Toggle.onChange(onChange);
        }, Toggle);
        Toggle.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "PrivacyPage";
    }
}
registerNamedRoute(() => new PrivacyPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/PrivacyPage", pageFullPath: "entry/src/main/ets/pages/profile/PrivacyPage", integratedHsp: "false", moduleType: "followWithHap" });
