if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface WeeklyReportPage_Params {
    weekData?: ReadDay[];
    totalMinutes?: number;
    totalBooks?: number;
    avgMinutes?: number;
    readingDays?: number;
    preferences?: string[];
    isLoading?: boolean;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { userApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { WeeklyReportData } from "@normalized:N&&&entry/src/main/ets/api/index&";
interface ReadDay {
    day: string;
    minutes: number;
}
class WeeklyReportPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__weekData = new ObservedPropertyObjectPU([], this, "weekData");
        this.__totalMinutes = new ObservedPropertySimplePU(0, this, "totalMinutes");
        this.__totalBooks = new ObservedPropertySimplePU(0, this, "totalBooks");
        this.__avgMinutes = new ObservedPropertySimplePU(0, this, "avgMinutes");
        this.__readingDays = new ObservedPropertySimplePU(0, this, "readingDays");
        this.__preferences = new ObservedPropertyObjectPU([], this, "preferences");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: WeeklyReportPage_Params) {
        if (params.weekData !== undefined) {
            this.weekData = params.weekData;
        }
        if (params.totalMinutes !== undefined) {
            this.totalMinutes = params.totalMinutes;
        }
        if (params.totalBooks !== undefined) {
            this.totalBooks = params.totalBooks;
        }
        if (params.avgMinutes !== undefined) {
            this.avgMinutes = params.avgMinutes;
        }
        if (params.readingDays !== undefined) {
            this.readingDays = params.readingDays;
        }
        if (params.preferences !== undefined) {
            this.preferences = params.preferences;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
    }
    updateStateVars(params: WeeklyReportPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__weekData.purgeDependencyOnElmtId(rmElmtId);
        this.__totalMinutes.purgeDependencyOnElmtId(rmElmtId);
        this.__totalBooks.purgeDependencyOnElmtId(rmElmtId);
        this.__avgMinutes.purgeDependencyOnElmtId(rmElmtId);
        this.__readingDays.purgeDependencyOnElmtId(rmElmtId);
        this.__preferences.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__weekData.aboutToBeDeleted();
        this.__totalMinutes.aboutToBeDeleted();
        this.__totalBooks.aboutToBeDeleted();
        this.__avgMinutes.aboutToBeDeleted();
        this.__readingDays.aboutToBeDeleted();
        this.__preferences.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __weekData: ObservedPropertyObjectPU<ReadDay[]>;
    get weekData() {
        return this.__weekData.get();
    }
    set weekData(newValue: ReadDay[]) {
        this.__weekData.set(newValue);
    }
    private __totalMinutes: ObservedPropertySimplePU<number>;
    get totalMinutes() {
        return this.__totalMinutes.get();
    }
    set totalMinutes(newValue: number) {
        this.__totalMinutes.set(newValue);
    }
    private __totalBooks: ObservedPropertySimplePU<number>;
    get totalBooks() {
        return this.__totalBooks.get();
    }
    set totalBooks(newValue: number) {
        this.__totalBooks.set(newValue);
    }
    private __avgMinutes: ObservedPropertySimplePU<number>;
    get avgMinutes() {
        return this.__avgMinutes.get();
    }
    set avgMinutes(newValue: number) {
        this.__avgMinutes.set(newValue);
    }
    private __readingDays: ObservedPropertySimplePU<number>;
    get readingDays() {
        return this.__readingDays.get();
    }
    set readingDays(newValue: number) {
        this.__readingDays.set(newValue);
    }
    private __preferences: ObservedPropertyObjectPU<string[]>;
    get preferences() {
        return this.__preferences.get();
    }
    set preferences(newValue: string[]) {
        this.__preferences.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    aboutToAppear() {
        this.loadWeeklyReport();
    }
    async loadWeeklyReport() {
        this.isLoading = true;
        try {
            const res = await userApi.getWeeklyReport();
            if (res.code === 200 && res.data) {
                const data: WeeklyReportData = res.data;
                const readDays: ReadDay[] = [];
                for (let i = 0; i < data.week_data.length; i++) {
                    const item = data.week_data[i];
                    readDays.push({
                        day: item.day,
                        minutes: item.minutes
                    });
                }
                this.weekData = readDays;
                this.totalMinutes = data.total_minutes;
                this.readingDays = data.reading_days;
                this.preferences = data.preferences;
                this.avgMinutes = Math.round(this.totalMinutes / 7);
                this.totalBooks = Math.floor(this.totalMinutes / 120); // 估算读完书籍数
            }
            else if (res.code === 401) {
                promptAction.showToast({ message: '请先登录', duration: 2000 });
                router.replaceUrl({ url: 'pages/LoginPage' });
            }
        }
        catch (error) {
            console.error('Load weekly report error:', error);
            promptAction.showToast({ message: '加载失败', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    getBarHeight(minutes: number): string {
        const maxMinutes = 120; // 最大2小时
        const percentage = Math.min((minutes / maxMinutes) * 100, 100);
        return percentage + '%';
    }
    formatTime(minutes: number): string {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}小时${mins}分钟`;
        }
        return `${mins}分钟`;
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(73:5)", "entry");
            Column.width('100%');
            Column.height('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(75:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(76:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('阅读周报');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(79:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(82:9)", "entry");
            Blank.width(52);
        }, Blank);
        Blank.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(87:7)", "entry");
            Scroll.layoutWeight(1);
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(88:9)", "entry");
            Column.padding(12);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 统计卡片
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(90:11)", "entry");
            // 统计卡片
            Column.width('100%');
            // 统计卡片
            Column.padding(20);
            // 统计卡片
            Column.backgroundColor('#FFFFFF');
            // 统计卡片
            Column.borderRadius(12);
            // 统计卡片
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本周阅读统计');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(91:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(96:13)", "entry");
            Row.width('100%');
        }, Row);
        this.StatItem.bind(this)('总时长', this.formatTime(this.totalMinutes));
        this.StatItem.bind(this)('读完书籍', this.totalBooks + '本');
        this.StatItem.bind(this)('日均时长', this.formatTime(this.avgMinutes));
        Row.pop();
        // 统计卡片
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 柱状图
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(110:11)", "entry");
            // 柱状图
            Column.width('100%');
            // 柱状图
            Column.padding(20);
            // 柱状图
            Column.backgroundColor('#FFFFFF');
            // 柱状图
            Column.borderRadius(12);
            // 柱状图
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('每日阅读时长');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(111:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 20 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(116:13)", "entry");
            Row.width('100%');
            Row.padding({ top: 16, bottom: 8 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const item = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(118:17)", "entry");
                    Column.layoutWeight(1);
                    Column.alignItems(HorizontalAlign.Center);
                }, Column);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Stack.create({ alignContent: Alignment.Bottom });
                    Stack.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(119:19)", "entry");
                    Stack.height(120);
                    Stack.width(24);
                }, Stack);
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(120:21)", "entry");
                    Column.width(24);
                    Column.height(this.getBarHeight(item.minutes));
                    Column.backgroundColor('#1E6FFF');
                    Column.borderRadius(4);
                }, Column);
                Column.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Column.create();
                    Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(125:21)", "entry");
                    Column.width(24);
                    Column.height('100%');
                    Column.backgroundColor('#F4F6FA');
                    Column.borderRadius(4);
                }, Column);
                Column.pop();
                Stack.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.day);
                    Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(134:19)", "entry");
                    Text.fontSize(11);
                    Text.fontColor('#6B7A99');
                    Text.margin({ top: 8 });
                }, Text);
                Text.pop();
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    Text.create(item.minutes + '');
                    Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(138:19)", "entry");
                    Text.fontSize(10);
                    Text.fontColor('#A0ABBE');
                    Text.margin({ top: 4 });
                }, Text);
                Text.pop();
                Column.pop();
            };
            this.forEachUpdateFunction(elmtId, this.weekData, forEachItemGenFunction);
        }, ForEach);
        ForEach.pop();
        Row.pop();
        // 柱状图
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 阅读偏好
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(156:11)", "entry");
            // 阅读偏好
            Column.width('100%');
            // 阅读偏好
            Column.padding(20);
            // 阅读偏好
            Column.backgroundColor('#FFFFFF');
            // 阅读偏好
            Column.borderRadius(12);
            // 阅读偏好
            Column.margin({ bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('阅读偏好');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(157:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 16 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.preferences.length > 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.PreferenceList.bind(this)();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.PreferenceItem.bind(this)('科幻', 40, '#1E6FFF');
                    this.PreferenceItem.bind(this)('历史', 30, '#E67E22');
                    this.PreferenceItem.bind(this)('现实', 20, '#27AE60');
                    this.PreferenceItem.bind(this)('其他', 10, '#A0ABBE');
                });
            }
        }, If);
        If.pop();
        // 阅读偏好
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 阅读建议
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(178:11)", "entry");
            // 阅读建议
            Column.width('100%');
            // 阅读建议
            Column.padding(20);
            // 阅读建议
            Column.backgroundColor('#FFFFFF');
            // 阅读建议
            Column.borderRadius(12);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('💡 阅读建议');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(179:13)", "entry");
            Text.fontSize(16);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.alignSelf(ItemAlign.Start);
            Text.margin({ bottom: 12 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('本周阅读表现不错！建议保持每天阅读的习惯，可以尝试阅读不同类型的书籍，拓展知识面。');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(184:13)", "entry");
            Text.fontSize(14);
            Text.fontColor('#6B7A99');
            Text.lineHeight(22);
        }, Text);
        Text.pop();
        // 阅读建议
        Column.pop();
        Column.pop();
        Scroll.pop();
        Column.pop();
    }
    StatItem(label: string, value: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(203:5)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Center);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(value);
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(204:7)", "entry");
            Text.fontSize(20);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1E6FFF');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(206:7)", "entry");
            Text.fontSize(12);
            Text.fontColor('#6B7A99');
            Text.margin({ top: 4 });
        }, Text);
        Text.pop();
        Column.pop();
    }
    PreferenceItem(label: string, percentage: number, color: string, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(216:5)", "entry");
            Row.width('100%');
            Row.margin({ bottom: 12 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(label);
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(217:7)", "entry");
            Text.fontSize(14);
            Text.fontColor('#1A1A2E');
            Text.width(50);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Start });
            Stack.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(219:7)", "entry");
            Stack.layoutWeight(1);
            Stack.height(8);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(220:9)", "entry");
            Row.width('100%');
            Row.height(8);
            Row.backgroundColor('#F4F6FA');
            Row.borderRadius(4);
        }, Row);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(223:9)", "entry");
            Row.width(percentage + '%');
            Row.height(8);
            Row.backgroundColor(color);
            Row.borderRadius(4);
        }, Row);
        Row.pop();
        Stack.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(percentage + '%');
            Text.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(228:7)", "entry");
            Text.fontSize(12);
            Text.fontColor('#6B7A99');
            Text.width(40);
            Text.textAlign(TextAlign.End);
        }, Text);
        Text.pop();
        Row.pop();
    }
    PreferenceList(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/profile/WeeklyReportPage.ets(238:5)", "entry");
            Column.width('100%');
        }, Column);
        this.PreferenceItem.bind(this)(this.preferences[0] || '科幻', 40, '#1E6FFF');
        this.PreferenceItem.bind(this)(this.preferences[1] || '历史', 30, '#E67E22');
        this.PreferenceItem.bind(this)(this.preferences[2] || '现实', 20, '#27AE60');
        this.PreferenceItem.bind(this)('其他', 10, '#A0ABBE');
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "WeeklyReportPage";
    }
}
registerNamedRoute(() => new WeeklyReportPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/profile/WeeklyReportPage", pageFullPath: "entry/src/main/ets/pages/profile/WeeklyReportPage", integratedHsp: "false", moduleType: "followWithHap" });
