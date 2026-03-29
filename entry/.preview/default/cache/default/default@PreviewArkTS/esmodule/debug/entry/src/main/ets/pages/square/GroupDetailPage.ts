if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface GroupDetailPage_Params {
    groupId?: number;
    groupInfo?: BookGroup | null;
    members?: GroupMember[];
    isLoading?: boolean;
    isJoining?: boolean;
    activeTab?: string;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { socialApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { BookGroup, GroupMember } from "@normalized:N&&&entry/src/main/ets/api/index&";
class GroupDetailPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__groupId = new ObservedPropertySimplePU(0, this, "groupId");
        this.__groupInfo = new ObservedPropertyObjectPU(null, this, "groupInfo");
        this.__members = new ObservedPropertyObjectPU([], this, "members");
        this.__isLoading = new ObservedPropertySimplePU(true, this, "isLoading");
        this.__isJoining = new ObservedPropertySimplePU(false, this, "isJoining");
        this.__activeTab = new ObservedPropertySimplePU('info', this, "activeTab");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: GroupDetailPage_Params) {
        if (params.groupId !== undefined) {
            this.groupId = params.groupId;
        }
        if (params.groupInfo !== undefined) {
            this.groupInfo = params.groupInfo;
        }
        if (params.members !== undefined) {
            this.members = params.members;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.isJoining !== undefined) {
            this.isJoining = params.isJoining;
        }
        if (params.activeTab !== undefined) {
            this.activeTab = params.activeTab;
        }
    }
    updateStateVars(params: GroupDetailPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__groupId.purgeDependencyOnElmtId(rmElmtId);
        this.__groupInfo.purgeDependencyOnElmtId(rmElmtId);
        this.__members.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__isJoining.purgeDependencyOnElmtId(rmElmtId);
        this.__activeTab.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__groupId.aboutToBeDeleted();
        this.__groupInfo.aboutToBeDeleted();
        this.__members.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__isJoining.aboutToBeDeleted();
        this.__activeTab.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __groupId: ObservedPropertySimplePU<number>;
    get groupId() {
        return this.__groupId.get();
    }
    set groupId(newValue: number) {
        this.__groupId.set(newValue);
    }
    private __groupInfo: ObservedPropertyObjectPU<BookGroup | null>;
    get groupInfo() {
        return this.__groupInfo.get();
    }
    set groupInfo(newValue: BookGroup | null) {
        this.__groupInfo.set(newValue);
    }
    private __members: ObservedPropertyObjectPU<GroupMember[]>;
    get members() {
        return this.__members.get();
    }
    set members(newValue: GroupMember[]) {
        this.__members.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __isJoining: ObservedPropertySimplePU<boolean>;
    get isJoining() {
        return this.__isJoining.get();
    }
    set isJoining(newValue: boolean) {
        this.__isJoining.set(newValue);
    }
    private __activeTab: ObservedPropertySimplePU<string>;
    get activeTab() {
        return this.__activeTab.get();
    }
    set activeTab(newValue: string) {
        this.__activeTab.set(newValue);
    }
    aboutToAppear() {
        const params = router.getParams() as Record<string, number>;
        if (params && params['groupId']) {
            this.groupId = params['groupId'];
            this.loadData();
        }
    }
    async loadData() {
        this.isLoading = true;
        try {
            const res = await socialApi.getGroupDetail(this.groupId);
            if (res.code === 200 && res.data) {
                this.groupInfo = res.data;
                this.loadMembers();
            }
            else {
                promptAction.showToast({ message: res.message || '获取小组信息失败', duration: 2000 });
            }
        }
        catch (err) {
            console.error('Load group info error:', err);
            promptAction.showToast({ message: '获取小组信息失败', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    async loadMembers() {
        try {
            const res = await socialApi.getGroupMembers(this.groupId);
            if (res.code === 200 && res.data) {
                this.members = res.data;
            }
        }
        catch (err) {
            console.error('Load members error:', err);
        }
    }
    async joinGroup() {
        if (this.isJoining || !this.groupInfo) {
            return;
        }
        if (this.groupInfo.is_member) {
            promptAction.showToast({ message: '您已经是该小组成员', duration: 2000 });
            return;
        }
        this.isJoining = true;
        try {
            const res = await socialApi.joinGroup(this.groupId);
            if (res.code === 200) {
                promptAction.showToast({ message: '加入成功', duration: 2000 });
                if (this.groupInfo) {
                    this.groupInfo.is_member = true;
                    this.groupInfo.member_count += 1;
                }
                this.loadMembers();
            }
            else {
                promptAction.showToast({ message: res.message || '加入失败', duration: 2000 });
            }
        }
        catch (err) {
            console.error('Join group error:', err);
            promptAction.showToast({ message: '加入失败，请重试', duration: 2000 });
        }
        finally {
            this.isJoining = false;
        }
    }
    getAvatarText(name: string): string {
        return name ? name.charAt(0) : '?';
    }
    formatTime(timeStr: string): string {
        const date = new Date(timeStr);
        return date.toLocaleDateString();
    }
    TabBar(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(94:5)", "entry");
            Row.width('100%');
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('小组信息');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(95:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.activeTab === 'info' ? '#1E6FFF' : '#6B7A99');
            Text.fontWeight(this.activeTab === 'info' ? FontWeight.Bold : FontWeight.Normal);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.padding({ top: 12, bottom: 12 });
            Text.border({ width: { bottom: 2 }, color: this.activeTab === 'info' ? '#1E6FFF' : 'transparent' });
            Text.onClick(() => { this.activeTab = 'info'; });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('成员列表');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(105:7)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.activeTab === 'members' ? '#1E6FFF' : '#6B7A99');
            Text.fontWeight(this.activeTab === 'members' ? FontWeight.Bold : FontWeight.Normal);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
            Text.padding({ top: 12, bottom: 12 });
            Text.border({ width: { bottom: 2 }, color: this.activeTab === 'members' ? '#1E6FFF' : 'transparent' });
            Text.onClick(() => { this.activeTab = 'members'; });
        }, Text);
        Text.pop();
        Row.pop();
    }
    InfoContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(122:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
            Scroll.layoutWeight(1);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(123:7)", "entry");
            Column.width('100%');
            Column.padding({ bottom: 24 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(124:9)", "entry");
            Column.width('100%');
            Column.padding({ bottom: 24 });
            Column.backgroundColor('#FFFFFF');
            Column.borderRadius(12);
            Column.margin({ top: 12, left: 12, right: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.getAvatarText(this.groupInfo?.name || ''));
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(125:11)", "entry");
            Text.width(80);
            Text.height(80);
            Text.borderRadius(20);
            Text.backgroundColor('#E8F0FF');
            Text.fontColor('#1E6FFF');
            Text.fontSize(32);
            Text.fontWeight(FontWeight.Bold);
            Text.textAlign(TextAlign.Center);
            Text.margin({ top: 30 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.groupInfo?.name || '');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(136:11)", "entry");
            Text.fontSize(22);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.margin({ top: 16 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(`${this.groupInfo?.member_count || 0} 位成员`);
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(142:11)", "entry");
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.groupInfo?.description) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.groupInfo.description);
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(148:13)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#6B7A99');
                        Text.margin({ top: 16, left: 24, right: 24 });
                        Text.textAlign(TextAlign.Center);
                        Text.maxLines(3);
                        Text.textOverflow({ overflow: TextOverflow.Ellipsis });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(157:11)", "entry");
            Row.margin({ top: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('创建者: ');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(158:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.groupInfo?.creator?.nickname || '未知');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(161:13)", "entry");
            Text.fontSize(13);
            Text.fontColor('#1E6FFF');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.groupInfo?.book_title) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(168:13)", "entry");
                        Row.margin({ top: 8 });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('共读书籍: ');
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(169:15)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('《' + this.groupInfo.book_title + '》');
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(172:15)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#1E6FFF');
                    }, Text);
                    Text.pop();
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('创建时间: ' + this.formatTime(this.groupInfo?.created_at || ''));
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(179:11)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
            Text.margin({ top: 8 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.groupInfo?.is_member ? '已加入' : (this.isJoining ? '加入中...' : '加入小组'));
            Button.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(190:9)", "entry");
            Button.width('90%');
            Button.height(48);
            Button.fontSize(16);
            Button.fontWeight(FontWeight.Medium);
            Button.backgroundColor(this.groupInfo?.is_member ? '#A0ABBE' : '#1E6FFF');
            Button.margin({ top: 24, left: 16, right: 16 });
            Button.enabled(!this.groupInfo?.is_member && !this.isJoining);
            Button.onClick(() => {
                this.joinGroup();
            });
        }, Button);
        Button.pop();
        Column.pop();
        Scroll.pop();
    }
    MemberItem(member: GroupMember, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(212:5)", "entry");
            Row.width('100%');
            Row.padding(14);
            Row.backgroundColor('#FFFFFF');
            Row.borderRadius(12);
            Row.margin({ bottom: 8 });
            Row.alignItems(VerticalAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (member.user.avatar) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(member.user.avatar);
                        Image.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(214:9)", "entry");
                        Image.width(44);
                        Image.height(44);
                        Image.borderRadius(22);
                        Image.objectFit(ImageFit.Cover);
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.getAvatarText(member.user.nickname));
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(218:9)", "entry");
                        Text.width(44);
                        Text.height(44);
                        Text.borderRadius(22);
                        Text.backgroundColor('#E8F0FF');
                        Text.fontColor('#1E6FFF');
                        Text.fontSize(18);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(225:7)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
            Column.margin({ left: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(member.user.nickname);
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(226:9)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(member.role === 'admin' ? '管理员' : '成员');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(228:9)", "entry");
            Text.fontSize(12);
            Text.fontColor(member.role === 'admin' ? '#1E6FFF' : '#A0ABBE');
            Text.margin({ top: 2 });
        }, Text);
        Text.pop();
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatTime(member.joined_at));
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(236:7)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
    }
    MembersContent(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Scroll.create();
            Scroll.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(249:5)", "entry");
            Scroll.scrollBar(BarState.Off);
            Scroll.backgroundColor('#F4F6FA');
            Scroll.layoutWeight(1);
        }, Scroll);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(250:7)", "entry");
            Column.width('100%');
            Column.padding({ left: 12, right: 12, top: 12, bottom: 12 });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.members.length === 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(252:11)", "entry");
                        Column.padding({ top: 50 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('暂无成员');
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(253:13)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        ForEach.create();
                        const forEachItemGenFunction = _item => {
                            const member = _item;
                            this.MemberItem.bind(this)(member);
                        };
                        this.forEachUpdateFunction(elmtId, this.members, forEachItemGenFunction);
                    }, ForEach);
                    ForEach.pop();
                });
            }
        }, If);
        If.pop();
        Column.pop();
        Scroll.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(273:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(274:7)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 48, bottom: 12 });
            Row.backgroundColor('#FFFFFF');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(275:9)", "entry");
            Text.fontSize(24);
            Text.fontColor('#1A1A2E');
            Text.onClick(() => {
                router.back();
            });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('小组详情');
            Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(282:9)", "entry");
            Text.fontSize(18);
            Text.fontColor('#1A1A2E');
            Text.fontWeight(FontWeight.Medium);
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(289:9)", "entry");
            Blank.width(24);
        }, Blank);
        Blank.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(297:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(298:11)", "entry");
                        LoadingProgress.width(40);
                        LoadingProgress.height(40);
                        LoadingProgress.color('#1E6FFF');
                    }, LoadingProgress);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(302:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#A0ABBE');
                        Text.margin({ top: 12 });
                    }, Text);
                    Text.pop();
                    Column.pop();
                });
            }
            else if (this.groupInfo) {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.TabBar.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.activeTab === 'info') {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.InfoContent.bind(this)();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.MembersContent.bind(this)();
                            });
                        }
                    }, If);
                    If.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(2, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(318:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('小组不存在');
                        Text.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(319:11)", "entry");
                        Text.fontSize(16);
                        Text.fontColor('#FF4D4F');
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('返回');
                        Button.debugLine("entry/src/main/ets/pages/square/GroupDetailPage.ets(322:11)", "entry");
                        Button.fontSize(14);
                        Button.fontColor('#1E6FFF');
                        Button.backgroundColor('transparent');
                        Button.margin({ top: 20 });
                        Button.onClick(() => {
                            router.back();
                        });
                    }, Button);
                    Button.pop();
                    Column.pop();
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
        return "GroupDetailPage";
    }
}
registerNamedRoute(() => new GroupDetailPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/square/GroupDetailPage", pageFullPath: "entry/src/main/ets/pages/square/GroupDetailPage", integratedHsp: "false", moduleType: "followWithHap" });
