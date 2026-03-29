if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface BottomNav_Params {
    currentRoute?: string;
    onTabChange?: (route: string) => void;
    tabs?: TabItem[];
}
// 底部导航栏组件
export interface TabItem {
    icon: string;
    activeIcon: string;
    label: string;
    route: string;
}
export class BottomNav extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__currentRoute = new SynchedPropertySimpleOneWayPU(params.currentRoute, this, "currentRoute");
        this.onTabChange = () => { };
        this.tabs = [
            { icon: '🏠', activeIcon: '🏠', label: '首页', route: 'pages/home/HomePage' },
            { icon: '🔥', activeIcon: '🔥', label: '书荒', route: 'pages/square/SquarePage' },
            { icon: '📚', activeIcon: '📚', label: '书架', route: 'pages/shelf/ShelfPage' },
            { icon: '💬', activeIcon: '💬', label: '消息', route: 'pages/message/MessagePage' },
            { icon: '👤', activeIcon: '👤', label: '我的', route: 'pages/profile/ProfilePage' },
        ];
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: BottomNav_Params) {
        if (params.currentRoute === undefined) {
            this.__currentRoute.set('pages/home/HomePage');
        }
        if (params.onTabChange !== undefined) {
            this.onTabChange = params.onTabChange;
        }
        if (params.tabs !== undefined) {
            this.tabs = params.tabs;
        }
    }
    updateStateVars(params: BottomNav_Params) {
        this.__currentRoute.reset(params.currentRoute);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__currentRoute.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__currentRoute.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __currentRoute: SynchedPropertySimpleOneWayPU<string>;
    get currentRoute() {
        return this.__currentRoute.get();
    }
    set currentRoute(newValue: string) {
        this.__currentRoute.set(newValue);
    }
    private onTabChange: (route: string) => void;
    private tabs: TabItem[];
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/components/BottomNav.ets(23:5)", "entry");
            Row.width('100%');
            Row.height(56);
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { top: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const tab = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/components/BottomNav.ets(25:9)", "entry");
                    Column.layoutWeight(1);
                    Column.height(56);
                    Column.justifyContent(FlexAlign.Center);
                    Column.alignItems(HorizontalAlign.Center);
                    Column.onClick(() => { this.onTabChange(tab.route); });
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(this.currentRoute === tab.route ? tab.activeIcon : tab.icon);
                    Text.debugLine("entry/src/main/ets/components/BottomNav.ets(26:11)", "entry");
                    Text.fontSize(22);
                    Text.margin({ bottom: 2 });
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(tab.label);
                    Text.debugLine("entry/src/main/ets/components/BottomNav.ets(29:11)", "entry");
                    Text.fontSize(11);
                    Text.fontColor(this.currentRoute === tab.route ? '#1E6FFF' : '#A0ABBE');
                    Text.fontWeight(this.currentRoute === tab.route ? FontWeight.Medium : FontWeight.Normal);
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.tabs, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
