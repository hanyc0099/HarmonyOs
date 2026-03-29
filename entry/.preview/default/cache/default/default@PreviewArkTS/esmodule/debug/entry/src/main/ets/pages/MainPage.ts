if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface MainPage_Params {
    currentRoute?: string;
}
import router from "@ohos:router";
class MainPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new ObservedPropertySimplePU('pages/home/HomePage', this, "currentRoute");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: MainPage_Params) {
        if (params.currentRoute !== undefined) {
            this.currentRoute = params.currentRoute;
        }
    }
    updateStateVars(params: MainPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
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
    aboutToAppear() {
        // 检查登录状态，未登录跳转到登录页
        const token: string | undefined = AppStorage.get('token');
        if (!token || token.length === 0) {
            router.replaceUrl({ url: 'pages/LoginPage' });
            return;
        }
        // 已登录，跳转到首页
        router.replaceUrl({ url: 'pages/home/HomePage' });
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/MainPage.ets(21:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 加载中状态
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/MainPage.ets(23:7)", "entry");
            // 加载中状态
            Column.layoutWeight(1);
            // 加载中状态
            Column.justifyContent(FlexAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('加载中...');
            Text.debugLine("entry/src/main/ets/pages/MainPage.ets(24:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        // 加载中状态
        Column.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "MainPage";
    }
}
registerNamedRoute(() => new MainPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/MainPage", pageFullPath: "entry/src/main/ets/pages/MainPage", integratedHsp: "false", moduleType: "followWithHap" });
