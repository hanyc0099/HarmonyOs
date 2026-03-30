import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { socialApi, Note, Comment, User } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct NoteDetailPage {
  @State noteId: number = 0
  @State note: Note | null = null
  @State comments: Comment[] = []
  @State isLoading: boolean = false
  @State commentText: string = ''
  @State isLiked: boolean = false
  @State currentUserId: number = 0
  @State showReportDialog: boolean = false
  @State reportReason: string = ''
  @State reportDescription: string = ''

  aboutToAppear() {
    const params = router.getParams() as Record<string, number>
    if (params && params.noteId) {
      this.noteId = params.noteId
      this.loadNoteDetail()
    }
    // 获取当前用户ID
    const user: User | undefined = AppStorage.get('user')
    if (user) {
      this.currentUserId = user.id
    }
  }

  // 检查是否是当前用户的笔记
  isMyNote(): boolean {
    return this.note?.user?.id === this.currentUserId
  }

  async deleteNote() {
    const res = await socialApi.deleteNote(this.noteId)
    if (res.code === 200) {
      promptAction.showToast({ message: '删除成功', duration: 2000 })
      router.back()
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    } else if (res.code === 403) {
      promptAction.showToast({ message: '无权删除', duration: 2000 })
    } else {
      promptAction.showToast({ message: res.message || '删除失败', duration: 2000 })
    }
  }

  async loadNoteDetail() {
    this.isLoading = true
    try {
      const noteRes = await socialApi.getNoteDetail(this.noteId)
      if (noteRes.code === 200 && noteRes.data) {
        this.note = noteRes.data
        this.isLiked = noteRes.data.is_liked
      }

      const commentsRes = await socialApi.getComments('note', this.noteId)
      if (commentsRes.code === 200 && commentsRes.data) {
        this.comments = commentsRes.data
      }
    } catch (error) {
      console.error('Load note detail error:', error)
      promptAction.showToast({ message: '加载失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  async handleLike() {
    const res = await socialApi.likeNote(this.noteId)
    if (res.code === 200) {
      this.isLiked = !this.isLiked
      if (this.note) {
        this.note.like_count += this.isLiked ? 1 : -1
      }
      promptAction.showToast({ message: this.isLiked ? '点赞成功' : '取消点赞', duration: 2000 })
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    }
  }

  async submitComment() {
    if (!this.commentText.trim()) {
      promptAction.showToast({ message: '请输入评论内容', duration: 2000 })
      return
    }

    const res = await socialApi.createComment('note', this.noteId, this.commentText, undefined)
    if (res.code === 200) {
      promptAction.showToast({ message: '评论成功', duration: 2000 })
      this.commentText = ''
      this.loadNoteDetail()
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    }
  }

  async submitReport() {
    if (!this.reportReason.trim()) {
      promptAction.showToast({ message: '请选择举报原因', duration: 2000 })
      return
    }

    try {
      const res = await socialApi.report('note', this.noteId, this.reportReason, this.reportDescription)
      if (res.code === 200) {
        promptAction.showToast({ message: '举报已提交，我们会尽快处理', duration: 2000 })
        this.showReportDialog = false
        this.reportReason = ''
        this.reportDescription = ''
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        promptAction.showToast({ message: res.message || '举报失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Submit report error:', error)
      promptAction.showToast({ message: '举报失败，请重试', duration: 2000 })
    }
  }

  formatTime(timeStr: string): string {
    const date = new Date(timeStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (hours < 1) return '刚刚'
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return date.toLocaleDateString()
  }

  @Builder
  NoteHeader() {
    Column() {
      Row() {
        if (this.note?.user?.avatar) {
          Image(httpClient.getMediaUrl(this.note.user.avatar))
            .width(42).height(42).borderRadius(21)
            .objectFit(ImageFit.Cover)
            .margin({ right: 12 })
        } else {
          Text(this.note?.user?.nickname ? this.note.user.nickname.charAt(0) : '?')
            .width(42).height(42).borderRadius(21)
            .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
            .fontSize(16).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center).margin({ right: 12 })
        }
        Column() {
          Text(this.note?.user?.nickname || '匿名用户')
            .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          if (this.note?.book_title) {
            Text('读《' + this.note.book_title + '》')
              .fontSize(12).fontColor('#1E6FFF').margin({ top: 4 })
          }
        }
        .alignItems(HorizontalAlign.Start).layoutWeight(1)
        Text(this.formatTime(this.note?.created_at || ''))
          .fontSize(12).fontColor('#A0ABBE')

        // 删除按钮（仅自己发布的笔记显示）
        if (this.isMyNote()) {
          Text('删除')
            .fontSize(13).fontColor('#E74C3C')
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .margin({ left: 8 })
            .onClick(() => {
              AlertDialog.show({
                title: '删除笔记',
                message: '确定要删除这条笔记吗？',
                primaryButton: {
                  value: '取消',
                  action: () => {}
                },
                secondaryButton: {
                  value: '删除',
                  action: () => this.deleteNote(),
                  fontColor: '#E74C3C'
                }
              })
            })
        }
      }
      .width('100%')

      Text(this.note?.content || '')
        .fontSize(15).fontColor('#2C2C3E').lineHeight(24)
        .margin({ top: 16, bottom: 16 })
        .width('100%')

      Row() {
        Row() {
          Text(this.isLiked ? '♥' : '♡')
            .fontSize(18)
            .fontColor(this.isLiked ? '#E74C3C' : '#A0ABBE')
          Text(' ' + (this.note?.like_count || 0))
            .fontSize(14).fontColor(this.isLiked ? '#E74C3C' : '#A0ABBE')
        }
        .padding({ left: 12, right: 12, top: 6, bottom: 6 })
        .backgroundColor(this.isLiked ? '#FCE8E8' : '#F4F6FA')
        .borderRadius(20)
        .onClick(() => this.handleLike())

        Row() {
          Text('💬')
            .fontSize(16)
          Text(' ' + (this.note?.comment_count || 0))
            .fontSize(14).fontColor('#A0ABBE')
        }
        .padding({ left: 12, right: 12, top: 6, bottom: 6 })
        .backgroundColor('#F4F6FA')
        .borderRadius(20)
        .margin({ left: 12 })

        Blank()

        Text('转发')
          .fontSize(14).fontColor('#A0ABBE')
          .padding({ left: 12, right: 12, top: 6, bottom: 6 })
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  CommentItem(item: Comment) {
    Row() {
      if (item.user?.avatar) {
        Image(httpClient.getMediaUrl(item.user.avatar))
          .width(36).height(36).borderRadius(18)
          .objectFit(ImageFit.Cover)
          .margin({ right: 10 })
      } else {
        Text(item.user?.nickname ? item.user.nickname.charAt(0) : '?')
          .width(36).height(36).borderRadius(18)
          .backgroundColor('#F0F3F8').fontColor('#6B7A99')
          .fontSize(14).fontWeight(FontWeight.Bold)
          .textAlign(TextAlign.Center).margin({ right: 10 })
      }
      Column() {
        Row() {
          Text(item.user?.nickname || '匿名用户')
            .fontSize(13).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
            .layoutWeight(1)
          Text(this.formatTime(item.created_at))
            .fontSize(11).fontColor('#A0ABBE')
        }
        .width('100%')
        Text(item.content)
          .fontSize(14).fontColor('#3A3A4E')
          .margin({ top: 6 })
          .width('100%')
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 14, bottom: 14 })
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('笔记详情')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('···')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .bindMenu([
            { value: '举报', action: () => { this.showReportDialog = true } }
          ], { onDisappear: () => {} })
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            this.NoteHeader()

            // 评论列表
            Column() {
              Text(`评论 (${this.comments.length})`)
                .fontSize(15).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
                .width('100%')
                .padding({ left: 16, right: 16, top: 16, bottom: 12 })

              if (this.comments.length === 0) {
                Column() {
                  Text('暂无评论')
                    .fontSize(14).fontColor('#A0ABBE')
                  Text('来发表第一条评论吧')
                    .fontSize(12).fontColor('#A0ABBE')
                    .margin({ top: 8 })
                }
                .width('100%')
                .padding({ top: 40, bottom: 40 })
                .alignItems(HorizontalAlign.Center)
              } else {
                ForEach(this.comments, (item: Comment) => {
                  this.CommentItem(item)
                })
              }
            }
            .width('100%')
            .backgroundColor('#FFFFFF')
            .margin({ top: 8 })
          }
          .width('100%')
          .alignItems(HorizontalAlign.Start)
        }
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')

        // 底部评论输入栏
        Row() {
          TextInput({ placeholder: '写评论...', text: this.commentText })
            .layoutWeight(1).height(40).fontSize(14)
            .placeholderColor('#A0ABBE')
            .backgroundColor('#F4F6FA').borderRadius(20)
            .padding({ left: 16, right: 16 })
            .onChange((v: string) => { this.commentText = v })

          Text('发送')
            .fontSize(14).fontColor('#FFFFFF')
            .backgroundColor(this.commentText ? '#1E6FFF' : '#A0ABBE')
            .padding({ left: 16, right: 16, top: 8, bottom: 8 })
            .borderRadius(20).margin({ left: 10 })
            .onClick(() => this.submitComment())
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 10, bottom: 24 })
        .backgroundColor('#FFFFFF')
        .border({ width: { top: 1 }, color: '#F0F3F8' })
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
    .bindSheet(this.showReportDialog, this.ReportDialog(), {
      height: SheetSize.FIT_CONTENT,
      dragBar: false,
      onDisappear: () => {
        this.showReportDialog = false
      }
    })
  }

  @Builder
  ReportDialog() {
    Column() {
      Text('举报内容')
        .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
        .margin({ bottom: 16 })

      Column() {
        Text('举报原因')
          .fontSize(14).fontColor('#6B7A99')
          .margin({ bottom: 8 })

        Flex({ wrap: FlexWrap.Wrap }) {
          ForEach(['内容违规', '侵权投诉', '虚假信息', '恶意攻击', '其他'], (reason: string) => {
            Text(reason)
              .fontSize(13).fontColor(this.reportReason === reason ? '#FFFFFF' : '#1A1A2E')
              .backgroundColor(this.reportReason === reason ? '#1E6FFF' : '#F4F6FA')
              .padding({ left: 12, right: 12, top: 6, bottom: 6 })
              .borderRadius(16)
              .margin({ right: 8, bottom: 8 })
              .onClick(() => { this.reportReason = reason })
          })
        }
      }
      .width('100%')
      .margin({ bottom: 16 })

      Column() {
        Text('详细描述（选填）')
          .fontSize(14).fontColor('#6B7A99')
          .margin({ bottom: 8 })

        TextArea({ placeholder: '请描述举报原因...', text: $$this.reportDescription })
          .width('100%').height(100)
          .backgroundColor('#F4F6FA').borderRadius(8)
          .padding(12)
          .fontSize(14)
          .placeholderColor('#A0ABBE')
      }
      .width('100%')
      .margin({ bottom: 16 })

      Row() {
        Button('取消')
          .fontSize(14).fontColor('#6B7A99')
          .backgroundColor('#F4F6FA').borderRadius(20)
          .layoutWeight(1)
          .onClick(() => {
            this.showReportDialog = false
            this.reportReason = ''
            this.reportDescription = ''
          })

        Button('提交举报')
          .fontSize(14).fontColor('#FFFFFF')
          .backgroundColor(this.reportReason ? '#1E6FFF' : '#A0ABBE')
          .borderRadius(20)
          .layoutWeight(1)
          .margin({ left: 12 })
          .enabled(!!this.reportReason)
          .onClick(() => this.submitReport())
      }
      .width('100%')
    }
    .width('90%')
    .padding(24)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
  }
}
