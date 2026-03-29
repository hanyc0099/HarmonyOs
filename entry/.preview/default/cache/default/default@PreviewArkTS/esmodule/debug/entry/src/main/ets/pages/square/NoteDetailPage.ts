if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface NoteDetailPage_Params {
    noteId?: number;
    note?: Note | null;
    comments?: Comment[];
    isLoading?: boolean;
    commentText?: string;
    isLiked?: boolean;
    currentUserId?: number;
}
import router from "@ohos:router";
import promptAction from "@ohos:promptAction";
import { socialApi } from "@normalized:N&&&entry/src/main/ets/api/index&";
import type { Note, Comment, User } from "@normalized:N&&&entry/src/main/ets/api/index&";
import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
class NoteDetailPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__noteId = new ObservedPropertySimplePU(0, this, "noteId");
        this.__note = new ObservedPropertyObjectPU(null, this, "note");
        this.__comments = new ObservedPropertyObjectPU([], this, "comments");
        this.__isLoading = new ObservedPropertySimplePU(false, this, "isLoading");
        this.__commentText = new ObservedPropertySimplePU('', this, "commentText");
        this.__isLiked = new ObservedPropertySimplePU(false, this, "isLiked");
        this.__currentUserId = new ObservedPropertySimplePU(0, this, "currentUserId");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: NoteDetailPage_Params) {
        if (params.noteId !== undefined) {
            this.noteId = params.noteId;
        }
        if (params.note !== undefined) {
            this.note = params.note;
        }
        if (params.comments !== undefined) {
            this.comments = params.comments;
        }
        if (params.isLoading !== undefined) {
            this.isLoading = params.isLoading;
        }
        if (params.commentText !== undefined) {
            this.commentText = params.commentText;
        }
        if (params.isLiked !== undefined) {
            this.isLiked = params.isLiked;
        }
        if (params.currentUserId !== undefined) {
            this.currentUserId = params.currentUserId;
        }
    }
    updateStateVars(params: NoteDetailPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__noteId.purgeDependencyOnElmtId(rmElmtId);
        this.__note.purgeDependencyOnElmtId(rmElmtId);
        this.__comments.purgeDependencyOnElmtId(rmElmtId);
        this.__isLoading.purgeDependencyOnElmtId(rmElmtId);
        this.__commentText.purgeDependencyOnElmtId(rmElmtId);
        this.__isLiked.purgeDependencyOnElmtId(rmElmtId);
        this.__currentUserId.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__noteId.aboutToBeDeleted();
        this.__note.aboutToBeDeleted();
        this.__comments.aboutToBeDeleted();
        this.__isLoading.aboutToBeDeleted();
        this.__commentText.aboutToBeDeleted();
        this.__isLiked.aboutToBeDeleted();
        this.__currentUserId.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __noteId: ObservedPropertySimplePU<number>;
    get noteId() {
        return this.__noteId.get();
    }
    set noteId(newValue: number) {
        this.__noteId.set(newValue);
    }
    private __note: ObservedPropertyObjectPU<Note | null>;
    get note() {
        return this.__note.get();
    }
    set note(newValue: Note | null) {
        this.__note.set(newValue);
    }
    private __comments: ObservedPropertyObjectPU<Comment[]>;
    get comments() {
        return this.__comments.get();
    }
    set comments(newValue: Comment[]) {
        this.__comments.set(newValue);
    }
    private __isLoading: ObservedPropertySimplePU<boolean>;
    get isLoading() {
        return this.__isLoading.get();
    }
    set isLoading(newValue: boolean) {
        this.__isLoading.set(newValue);
    }
    private __commentText: ObservedPropertySimplePU<string>;
    get commentText() {
        return this.__commentText.get();
    }
    set commentText(newValue: string) {
        this.__commentText.set(newValue);
    }
    private __isLiked: ObservedPropertySimplePU<boolean>;
    get isLiked() {
        return this.__isLiked.get();
    }
    set isLiked(newValue: boolean) {
        this.__isLiked.set(newValue);
    }
    private __currentUserId: ObservedPropertySimplePU<number>;
    get currentUserId() {
        return this.__currentUserId.get();
    }
    set currentUserId(newValue: number) {
        this.__currentUserId.set(newValue);
    }
    aboutToAppear() {
        const params = router.getParams() as Record<string, number>;
        if (params && params.noteId) {
            this.noteId = params.noteId;
            this.loadNoteDetail();
        }
        // 获取当前用户ID
        const user: User | undefined = AppStorage.get('user');
        if (user) {
            this.currentUserId = user.id;
        }
    }
    // 检查是否是当前用户的笔记
    isMyNote(): boolean {
        return this.note?.user?.id === this.currentUserId;
    }
    async deleteNote() {
        const res = await socialApi.deleteNote(this.noteId);
        if (res.code === 200) {
            promptAction.showToast({ message: '删除成功', duration: 2000 });
            router.back();
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
        else if (res.code === 403) {
            promptAction.showToast({ message: '无权删除', duration: 2000 });
        }
        else {
            promptAction.showToast({ message: res.message || '删除失败', duration: 2000 });
        }
    }
    async loadNoteDetail() {
        this.isLoading = true;
        try {
            const noteRes = await socialApi.getNoteDetail(this.noteId);
            if (noteRes.code === 200 && noteRes.data) {
                this.note = noteRes.data;
                this.isLiked = noteRes.data.is_liked;
            }
            const commentsRes = await socialApi.getComments('note', this.noteId);
            if (commentsRes.code === 200 && commentsRes.data) {
                this.comments = commentsRes.data;
            }
        }
        catch (error) {
            console.error('Load note detail error:', error);
            promptAction.showToast({ message: '加载失败', duration: 2000 });
        }
        finally {
            this.isLoading = false;
        }
    }
    async handleLike() {
        const res = await socialApi.likeNote(this.noteId);
        if (res.code === 200) {
            this.isLiked = !this.isLiked;
            if (this.note) {
                this.note.like_count += this.isLiked ? 1 : -1;
            }
            promptAction.showToast({ message: this.isLiked ? '点赞成功' : '取消点赞', duration: 2000 });
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
    }
    async submitComment() {
        if (!this.commentText.trim()) {
            promptAction.showToast({ message: '请输入评论内容', duration: 2000 });
            return;
        }
        const res = await socialApi.createComment('note', this.noteId, this.commentText, undefined);
        if (res.code === 200) {
            promptAction.showToast({ message: '评论成功', duration: 2000 });
            this.commentText = '';
            this.loadNoteDetail();
        }
        else if (res.code === 401) {
            promptAction.showToast({ message: '请先登录', duration: 2000 });
            router.replaceUrl({ url: 'pages/LoginPage' });
        }
    }
    formatTime(timeStr: string): string {
        const date = new Date(timeStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        if (hours < 1)
            return '刚刚';
        if (hours < 24)
            return `${hours}小时前`;
        if (days < 7)
            return `${days}天前`;
        return date.toLocaleDateString();
    }
    NoteHeader(parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(117:5)", "entry");
            Column.width('100%');
            Column.padding(16);
            Column.backgroundColor('#FFFFFF');
            Column.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(118:7)", "entry");
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.note?.user?.avatar) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(this.note.user.avatar));
                        Image.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(120:11)", "entry");
                        Image.width(42);
                        Image.height(42);
                        Image.borderRadius(21);
                        Image.objectFit(ImageFit.Cover);
                        Image.margin({ right: 12 });
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.note?.user?.nickname ? this.note.user.nickname.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(125:11)", "entry");
                        Text.width(42);
                        Text.height(42);
                        Text.borderRadius(21);
                        Text.backgroundColor('#E8F0FF');
                        Text.fontColor('#1E6FFF');
                        Text.fontSize(16);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ right: 12 });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(131:9)", "entry");
            Column.alignItems(HorizontalAlign.Start);
            Column.layoutWeight(1);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.note?.user?.nickname || '匿名用户');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(132:11)", "entry");
            Text.fontSize(15);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.note?.book_title) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('读《' + this.note.book_title + '》');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(135:13)", "entry");
                        Text.fontSize(12);
                        Text.fontColor('#1E6FFF');
                        Text.margin({ top: 4 });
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
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatTime(this.note?.created_at || ''));
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(140:9)", "entry");
            Text.fontSize(12);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 删除按钮（仅自己发布的笔记显示）
            if (this.isMyNote()) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('删除');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(145:11)", "entry");
                        Text.fontSize(13);
                        Text.fontColor('#E74C3C');
                        Text.padding({ left: 8, right: 8, top: 4, bottom: 4 });
                        Text.margin({ left: 8 });
                        Text.onClick(() => {
                            AlertDialog.show({
                                title: '删除笔记',
                                message: '确定要删除这条笔记吗？',
                                primaryButton: {
                                    value: '取消',
                                    action: () => { }
                                },
                                secondaryButton: {
                                    value: '删除',
                                    action: () => this.deleteNote(),
                                    fontColor: '#E74C3C'
                                }
                            });
                        });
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
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.note?.content || '');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(168:7)", "entry");
            Text.fontSize(15);
            Text.fontColor('#2C2C3E');
            Text.lineHeight(24);
            Text.margin({ top: 16, bottom: 16 });
            Text.width('100%');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(173:7)", "entry");
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(174:9)", "entry");
            Row.padding({ left: 12, right: 12, top: 6, bottom: 6 });
            Row.backgroundColor(this.isLiked ? '#FCE8E8' : '#F4F6FA');
            Row.borderRadius(20);
            Row.onClick(() => this.handleLike());
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.isLiked ? '♥' : '♡');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(175:11)", "entry");
            Text.fontSize(18);
            Text.fontColor(this.isLiked ? '#E74C3C' : '#A0ABBE');
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(' ' + (this.note?.like_count || 0));
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(178:11)", "entry");
            Text.fontSize(14);
            Text.fontColor(this.isLiked ? '#E74C3C' : '#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(186:9)", "entry");
            Row.padding({ left: 12, right: 12, top: 6, bottom: 6 });
            Row.backgroundColor('#F4F6FA');
            Row.borderRadius(20);
            Row.margin({ left: 12 });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('💬');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(187:11)", "entry");
            Text.fontSize(16);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(' ' + (this.note?.comment_count || 0));
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(189:11)", "entry");
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
            Blank.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(197:9)", "entry");
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('转发');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(199:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#A0ABBE');
            Text.padding({ left: 12, right: 12, top: 6, bottom: 6 });
        }, Text);
        Text.pop();
        Row.pop();
        Column.pop();
    }
    CommentItem(item: Comment, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(213:5)", "entry");
            Row.width('100%');
            Row.padding({ left: 16, right: 16, top: 14, bottom: 14 });
            Row.backgroundColor('#FFFFFF');
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (item.user?.avatar) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create(httpClient.getMediaUrl(item.user.avatar));
                        Image.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(215:9)", "entry");
                        Image.width(36);
                        Image.height(36);
                        Image.borderRadius(18);
                        Image.objectFit(ImageFit.Cover);
                        Image.margin({ right: 10 });
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(item.user?.nickname ? item.user.nickname.charAt(0) : '?');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(220:9)", "entry");
                        Text.width(36);
                        Text.height(36);
                        Text.borderRadius(18);
                        Text.backgroundColor('#F0F3F8');
                        Text.fontColor('#6B7A99');
                        Text.fontSize(14);
                        Text.fontWeight(FontWeight.Bold);
                        Text.textAlign(TextAlign.Center);
                        Text.margin({ right: 10 });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(226:7)", "entry");
            Column.layoutWeight(1);
            Column.alignItems(HorizontalAlign.Start);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(227:9)", "entry");
            Row.width('100%');
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.user?.nickname || '匿名用户');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(228:11)", "entry");
            Text.fontSize(13);
            Text.fontWeight(FontWeight.Medium);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(this.formatTime(item.created_at));
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(231:11)", "entry");
            Text.fontSize(11);
            Text.fontColor('#A0ABBE');
        }, Text);
        Text.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create(item.content);
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(235:9)", "entry");
            Text.fontSize(14);
            Text.fontColor('#3A3A4E');
            Text.margin({ top: 6 });
            Text.width('100%');
        }, Text);
        Text.pop();
        Column.pop();
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(250:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.backgroundColor('#F4F6FA');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 顶部栏
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(252:7)", "entry");
            // 顶部栏
            Row.width('100%');
            // 顶部栏
            Row.backgroundColor('#FFFFFF');
            // 顶部栏
            Row.border({ width: { bottom: 1 }, color: '#F0F3F8' });
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('←');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(253:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
            Text.onClick(() => { router.back(); });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('笔记详情');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(256:9)", "entry");
            Text.fontSize(17);
            Text.fontWeight(FontWeight.Bold);
            Text.fontColor('#1A1A2E');
            Text.layoutWeight(1);
            Text.textAlign(TextAlign.Center);
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create('···');
            Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(259:9)", "entry");
            Text.fontSize(20);
            Text.fontColor('#1A1A2E');
            Text.padding(16);
        }, Text);
        Text.pop();
        // 顶部栏
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isLoading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(266:9)", "entry");
                        Column.layoutWeight(1);
                        Column.justifyContent(FlexAlign.Center);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('加载中...');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(267:11)", "entry");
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
                        Scroll.create();
                        Scroll.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(273:9)", "entry");
                        Scroll.scrollBar(BarState.Off);
                        Scroll.backgroundColor('#F4F6FA');
                    }, Scroll);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(274:11)", "entry");
                        Column.width('100%');
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.NoteHeader.bind(this)();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 评论列表
                        Column.create();
                        Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(278:13)", "entry");
                        // 评论列表
                        Column.width('100%');
                        // 评论列表
                        Column.backgroundColor('#FFFFFF');
                        // 评论列表
                        Column.margin({ top: 8 });
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`评论 (${this.comments.length})`);
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(279:15)", "entry");
                        Text.fontSize(15);
                        Text.fontWeight(FontWeight.Bold);
                        Text.fontColor('#1A1A2E');
                        Text.width('100%');
                        Text.padding({ left: 16, right: 16, top: 16, bottom: 12 });
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.comments.length === 0) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Column.create();
                                    Column.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(285:17)", "entry");
                                    Column.width('100%');
                                    Column.padding({ top: 40, bottom: 40 });
                                    Column.alignItems(HorizontalAlign.Center);
                                }, Column);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('暂无评论');
                                    Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(286:19)", "entry");
                                    Text.fontSize(14);
                                    Text.fontColor('#A0ABBE');
                                }, Text);
                                Text.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create('来发表第一条评论吧');
                                    Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(288:19)", "entry");
                                    Text.fontSize(12);
                                    Text.fontColor('#A0ABBE');
                                    Text.margin({ top: 8 });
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
                                        const item = _item;
                                        this.CommentItem.bind(this)(item);
                                    };
                                    this.forEachUpdateFunction(elmtId, this.comments, forEachItemGenFunction);
                                }, ForEach);
                                ForEach.pop();
                            });
                        }
                    }, If);
                    If.pop();
                    // 评论列表
                    Column.pop();
                    Column.pop();
                    Scroll.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 底部评论输入栏
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(312:9)", "entry");
                        // 底部评论输入栏
                        Row.width('100%');
                        // 底部评论输入栏
                        Row.padding({ left: 16, right: 16, top: 10, bottom: 24 });
                        // 底部评论输入栏
                        Row.backgroundColor('#FFFFFF');
                        // 底部评论输入栏
                        Row.border({ width: { top: 1 }, color: '#F0F3F8' });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        TextInput.create({ placeholder: '写评论...', text: this.commentText });
                        TextInput.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(313:11)", "entry");
                        TextInput.layoutWeight(1);
                        TextInput.height(40);
                        TextInput.fontSize(14);
                        TextInput.placeholderColor('#A0ABBE');
                        TextInput.backgroundColor('#F4F6FA');
                        TextInput.borderRadius(20);
                        TextInput.padding({ left: 16, right: 16 });
                        TextInput.onChange((v: string) => { this.commentText = v; });
                    }, TextInput);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('发送');
                        Text.debugLine("entry/src/main/ets/pages/square/NoteDetailPage.ets(320:11)", "entry");
                        Text.fontSize(14);
                        Text.fontColor('#FFFFFF');
                        Text.backgroundColor(this.commentText ? '#1E6FFF' : '#A0ABBE');
                        Text.padding({ left: 16, right: 16, top: 8, bottom: 8 });
                        Text.borderRadius(20);
                        Text.margin({ left: 10 });
                        Text.onClick(() => this.submitComment());
                    }, Text);
                    Text.pop();
                    // 底部评论输入栏
                    Row.pop();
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
        return "NoteDetailPage";
    }
}
registerNamedRoute(() => new NoteDetailPage(undefined, {}), "", { bundleName: "com.example.harmonyreader", moduleName: "entry", pagePath: "pages/square/NoteDetailPage", pageFullPath: "entry/src/main/ets/pages/square/NoteDetailPage", integratedHsp: "false", moduleType: "followWithHap" });
