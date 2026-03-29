if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ChangeAvatarPage_Params {
    avatarUrl?: string;
    isUploading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
import picker from "@ohos:file.picker";
interface UserInfo {
    avatar: string;
}
class ChangeAvatarPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__avatarUrl = new ObservedPropertySimplePU('', this, "avatarUrl");
        this.__isUploading = new ObservedPropertySimplePU(false, this, "isUploading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ChangeAvatarPage_Params) {
        if (params.avatarUrl !== undefined) {
            this.avatarUrl = params.avatarUrl;
        }
        if (params.isUploading !== undefined) {
            this.isUploading = params.isUploading;
        }
    }
    updateStateVars(params: ChangeAvatarPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__avatarUrl.purgeDependencyOnElmtId(rmElmtId);
        this.__isUploading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__avatarUrl.aboutToBeDeleted();
        this.__isUploading.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __avatarUrl: ObservedPropertySimplePU<string>;
    get avatarUrl() {
        return this.__avatarUrl.get();
    }
    set avatarUrl(newValue: string) {
        this.__avatarUrl.set(newValue);
    }
    private __isUploading: ObservedPropertySimplePU<boolean>;
    get isUploading() {
        return this.__isUploading.get();
    }
    set isUploading(newValue: boolean) {
        this.__isUploading.set(newValue);
    }
    aboutToAppear() {
        this.loadCurrentAvatar();
    }
    loadCurrentAvatar() {
        const user = AppStorage.get('user') as UserInfo | undefined;
        if (user && user.avatar) {
            this.avatarUrl = user.avatar;
        }
    }
    getDisplayAvatarUrl(): string {
        return httpClient.getMediaUrl(this.avatarUrl);
    }
    async selectImage() {
        try {
            const photoPicker = new picker.PhotoViewPicker();
            const result: picker.PhotoSelectResult = await photoPicker.select({
                MIMEType: picker.PhotoViewMIMETypes.IMAGE_TYPE,
                maxSelectNumber: 1
            });
            if (result && result.photoUris && result.photoUris.length > 0) {
                const uri: string = result.photoUris[0];
                this.uploadAvatar(uri);
            }
        }
        catch (err) {
            console.error('Select image error:', err);
            promptAction.showToast({ message: '选择图片失败', duration: 2000 });
        }
    }
    async uploadAvatar(uri: string) {
        this.isUploading = true;
        try {
            const res = await userApi.uploadAvatar(uri);
            if (res.code === 200 && res.data) {
                this.avatarUrl = res.data.avatar;
                promptAction.showToast({ message: '头像上传成功', duration: 2000 });
                const user = AppStorage.get('user') as UserInfo | undefined;
                if (user) {
                    user.avatar = res.data.avatar;
                    AppStorage.setOrCreate('user', user);
                }
                setTimeout(() => {
                    router.back();
                }, 1500);
            }
            else {
                promptAction.showToast({ message: res.message || '上传失败', duration: 2000 });
            }
        }
        catch (err) {
            console.error('Upload avatar error:', err);
            promptAction.showToast({ message: '上传失败', duration: 2000 });
        }
        finally {
            this.isUploading = false;
        }
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(79:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(80:7)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('✕');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(81:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('更换头像');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(84:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(87:9)", "entry");
            Text.padding(16);
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(93:7)", "entry");
            Column.layoutWeight(1);
            Column.justifyContent(FlexAlign.Center);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.avatarUrl) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(this.getDisplayAvatarUrl());
                        Image.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(95:11)", "entry");
                        Image.width(150);
                        Image.height(150);
                        Image.borderRadius(75);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('?');
                        Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(100:11)", "entry");
                        Text.width(150);
                        Text.height(150);
                        Text.borderRadius(75);
                        Text.backgroundColor('#E8F0FF');
                        Text.fontColor('#1E6FFF');
                        Text.fontSize(60);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('点击按钮选择新头像');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(110:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isUploading ? '上传中...' : '选择图片');
            Button.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(114:9)", "entry");
            Button.width(200);
            Button.height(48);
            Button.fontSize(16);
            Button.fontColor('#FFFFFF');
            Button.backgroundColor('#1E6FFF');
            Button.borderRadius(24);
            Button.margin({ top: 40 });
            Button.enabled(!this.isUploading);
            Button.onClick(() => this.selectImage());
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(125:9)", "entry");
            Column.margin({ top: 40 });
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('提示：');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(126:11)", "entry");
            Text.fontSize(14);
            Text.fontColor('#1A1A2E');
            Text.fontWeight(FontWeight.Medium);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('• 支持 jpg、png、gif、webp 格式');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(128:11)", "entry");
            Text.fontSize(12);
            Text.fontColor('#6B7A99');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('• 图片大小不超过 2MB');
            Text.debugLine("entry/src/main/ets/pages/profile/ChangeAvatarPage.ets(130:11)", "entry");
            Text.fontSize(12);
            Text.fontColor('#6B7A99');
        }, Text);
        Text.pop();
        Column.pop();
        Column.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ChangeAvatarPage";
    }
}
registerNamedRoute(() => new ChangeAvatarPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/ChangeAvatarPage", pageFullPath: "entry/src/main/ets/pages/profile/ChangeAvatarPage", integratedHsp: "false", moduleType: "followWithHap" });
