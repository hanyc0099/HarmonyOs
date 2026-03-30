import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { bookApi, Book, Chapter, socialApi, Note } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct BookDetailPage {
  @State bookId: number = 0
  @State book: Book | null = null
  @State chapters: Chapter[] = []
  @State notes: Note[] = []
  @State isLoading: boolean = false
  @State isInShelf: boolean = false
  @State activeTab: string = 'info' // info, chapters, notes

  aboutToAppear() {
    // 获取参数
    const params = router.getParams() as Record<string, number>
    if (params && params.bookId) {
      this.bookId = params.bookId
      this.loadBookDetail()
    }
  }

  async loadBookDetail() {
    this.isLoading = true
    try {
      // 加载书籍详情
      const bookRes = await bookApi.getBookDetail(this.bookId)
      if (bookRes.code === 200 && bookRes.data) {
        this.book = bookRes.data
      }

      // 加载章节列表
      const chaptersRes = await bookApi.getChapters(this.bookId)
      if (chaptersRes.code === 200 && chaptersRes.data) {
        this.chapters = chaptersRes.data
      }

      // 加载本书的书评
      const reviewsRes = await socialApi.getBookReviews(this.bookId)
      if (reviewsRes.code === 200 && reviewsRes.data) {
        this.notes = reviewsRes.data
      }
    } catch (error) {
      console.error('Load book detail error:', error)
      promptAction.showToast({ message: '加载失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  async addToShelf() {
    // 加入书架时默认设为'reading'状态，这样在书架的"在读"标签下能看到
    const res = await bookApi.addToShelf(this.bookId, 'reading')
    if (res.code === 200) {
      this.isInShelf = true
      promptAction.showToast({ message: '已加入书架', duration: 2000 })
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    }
  }

  getCategoryColor(category: string): string {
    const colors: Map<string, string> = new Map([
      ['科幻', '#1E6FFF'],
      ['玄幻', '#9B59B6'],
      ['历史', '#E67E22'],
      ['现实', '#27AE60'],
      ['言情', '#E74C3C'],
    ])
    return colors.get(category) || '#6B7A99'
  }

  @Builder
  TabBar() {
    Row() {
      this.TabItem('详情', 'info')
      this.TabItem('目录', 'chapters')
      this.TabItem('书评', 'notes')
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  TabItem(label: string, tab: string) {
    Text(label)
      .fontSize(14)
      .fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99')
      .fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal)
      .layoutWeight(1)
      .textAlign(TextAlign.Center)
      .padding({ top: 12, bottom: 12 })
      .border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' })
      .onClick(() => { this.activeTab = tab })
  }

  @Builder
  LatestChapterText() {
    if (this.chapters.length > 0) {
      Text(this.chapters[this.chapters.length - 1].title)
        .fontSize(14).fontColor('#1A1A2E')
    } else {
      Text('暂无章节')
        .fontSize(14).fontColor('#A0ABBE')
    }
  }

  @Builder
  InfoTab() {
    Scroll() {
      Column() {
        // 书籍基本信息
        Row() {
          Stack() {
            if (this.book?.cover) {
              Image(httpClient.getMediaUrl(this.book.cover))
                .width(100).height(140)
                .borderRadius(8)
                .objectFit(ImageFit.Cover)
            } else {
              Column()
                .width(100).height(140)
                .borderRadius(8)
                .backgroundColor('#D0E4FF')
              Text(this.book?.title ? this.book.title.charAt(0) : '?')
                .fontSize(36).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
            }
          }
          .margin({ right: 16 })

          Column() {
            Text(this.book?.title || '未知书名')
              .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis })
            Text(this.book?.author_name || this.book?.author?.nickname || '未知作者')
              .fontSize(14).fontColor('#6B7A99').margin({ top: 8 })

            Row() {
              Text(this.book?.category || '其他')
                .fontSize(12).fontColor('#FFFFFF')
                .backgroundColor(this.getCategoryColor(this.book?.category || ''))
                .padding({ left: 8, right: 8, top: 2, bottom: 2 })
                .borderRadius(4)
            }
            .margin({ top: 12 })

            Row() {
              Text('★ ' + (this.book?.read_count ? (this.book.read_count / 10000).toFixed(1) + '万' : '0') + '人读过')
                .fontSize(12).fontColor('#A0ABBE')
            }
            .margin({ top: 8 })
          }
          .layoutWeight(1)
          .alignItems(HorizontalAlign.Start)
        }
        .width('100%')
        .padding(16)
        .backgroundColor('#FFFFFF')

        // 简介
        Column() {
          Text('简介')
            .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
            .margin({ bottom: 12 })
          Text(this.book?.description || '暂无简介')
            .fontSize(14).fontColor('#6B7A99').lineHeight(22)
        }
        .width('100%')
        .padding(16)
        .backgroundColor('#FFFFFF')
        .margin({ top: 8 })

        // 最新章节
        Column() {
          Row() {
            Text('最新章节')
              .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .layoutWeight(1)
            Text('查看全部')
              .fontSize(13).fontColor('#1E6FFF')
              .onClick(() => { this.activeTab = 'chapters' })
          }
          .margin({ bottom: 12 })

          this.LatestChapterText()
        }
        .width('100%')
        .padding(16)
        .backgroundColor('#FFFFFF')
        .margin({ top: 8 })
      }
      .width('100%')
      .alignItems(HorizontalAlign.Start)
      .justifyContent(FlexAlign.Start)
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
  }

  @Builder
  ChaptersTab() {
    Scroll() {
      Column() {
        if (this.chapters.length === 0) {
          Column() {
            Text('暂无章节')
              .fontSize(14).fontColor('#A0ABBE')
          }
          .width('100%')
          .padding({ top: 50 })
          .alignItems(HorizontalAlign.Center)
        } else {
          ForEach(this.chapters, (chapter: Chapter, index: number) => {
            Row() {
              Text(`第${index + 1}章 ${chapter.title}`)
                .fontSize(14).fontColor('#1A1A2E').layoutWeight(1)
              Text('›')
                .fontSize(18).fontColor('#C0C8D8')
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 14, bottom: 14 })
            .border({ width: { bottom: 1 }, color: '#F0F3F8' })
            .backgroundColor('#FFFFFF')
            .onClick(() => {
              router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: this.bookId, chapterId: chapter.id } })
            })
          })
        }
      }
      .width('100%')
      .alignItems(HorizontalAlign.Start)
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
  }

  @State isReviewDialogOpen: boolean = false
  @State reviewContent: string = ''

  @State isReportDialogOpen: boolean = false
  @State reportReason: string = ''
  @State reportDescription: string = ''
  reportReasons: string[] = ['内容违规', '侵权抄袭', '虚假宣传', '其他问题']

  async submitReview() {
    if (!this.reviewContent.trim()) {
      promptAction.showToast({ message: '请输入书评内容', duration: 2000 })
      return
    }
    const res = await socialApi.createReview(this.reviewContent, this.bookId)
    if (res.code === 200) {
      promptAction.showToast({ message: '书评发布成功', duration: 2000 })
      this.isReviewDialogOpen = false
      this.reviewContent = ''
      // 刷新书评列表
      const reviewsRes = await socialApi.getBookReviews(this.bookId)
      if (reviewsRes.code === 200 && reviewsRes.data) {
        this.notes = reviewsRes.data
      }
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    } else {
      promptAction.showToast({ message: res.message || '发布失败', duration: 2000 })
    }
  }

  @Builder
  NotesTab() {
    Scroll() {
      Column() {
        // 写书评按钮
        Row() {
          Button('写书评')
            .fontSize(14)
            .fontColor('#1E6FFF')
            .backgroundColor('#E8F0FF')
            .borderRadius(16)
            .padding({ left: 20, right: 20, top: 6, bottom: 6 })
            .onClick(() => {
              this.isReviewDialogOpen = true
            })
        }
        .width('100%')
        .padding({ top: 12, bottom: 12 })

        if (this.notes.length === 0) {
          Column() {
            Text('暂无书评')
              .fontSize(14).fontColor('#A0ABBE')
            Text('来发表第一条书评吧')
              .fontSize(12).fontColor('#A0ABBE')
              .margin({ top: 8 })
          }
          .width('100%')
          .padding({ top: 50 })
          .alignItems(HorizontalAlign.Center)
        } else {
          ForEach(this.notes, (note: Note) => {
            Column() {
              Row() {
                if (note.user?.avatar) {
                  Image(httpClient.getMediaUrl(note.user.avatar))
                    .width(32).height(32).borderRadius(16)
                    .objectFit(ImageFit.Cover)
                    .margin({ right: 10 })
                } else {
                  Text(note.user?.nickname ? note.user.nickname.charAt(0) : '?')
                    .width(32).height(32).borderRadius(16)
                    .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
                    .fontSize(13).fontWeight(FontWeight.Bold)
                    .textAlign(TextAlign.Center).margin({ right: 10 })
                }
                Text(note.user?.nickname || '匿名用户')
                  .fontSize(13).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
                  .layoutWeight(1)
                Text('♡ ' + note.like_count)
                  .fontSize(12).fontColor('#A0ABBE')
              }
              .width('100%')
              .alignItems(VerticalAlign.Center)

              Text(note.content)
                .fontSize(14).fontColor('#3A3A4E').lineHeight(22)
                .margin({ top: 10 })
                .maxLines(3).textOverflow({ overflow: TextOverflow.Ellipsis })
                .width('100%')
            }
            .width('100%')
            .padding(16)
            .backgroundColor('#FFFFFF')
            .border({ width: { bottom: 1 }, color: '#F0F3F8' })
            .alignItems(HorizontalAlign.Start)
            .margin({ bottom: 8 })
            .borderRadius(8)
          })
        }
      }
      .width('100%')
      .padding({ left: 12, right: 12, bottom: 12 })
      .alignItems(HorizontalAlign.Start)
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
  }

  // 书评输入弹窗
  @Builder
  ReviewDialog() {
    Column() {
      Text('写书评')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor('#1A1A2E')
        .margin({ bottom: 16 })

      TextArea({ placeholder: '分享你对这本书的看法...', text: $$this.reviewContent })
        .width('100%')
        .height(150)
        .backgroundColor('#F4F6FA')
        .borderRadius(8)
        .padding(12)
        .fontSize(14)
        .placeholderColor('#A0ABBE')

      Row() {
        Button('取消')
          .fontSize(14)
          .fontColor('#6B7A99')
          .backgroundColor('#F4F6FA')
          .borderRadius(20)
          .padding({ left: 24, right: 24, top: 8, bottom: 8 })
          .onClick(() => {
            this.isReviewDialogOpen = false
            this.reviewContent = ''
          })

        Button('发布')
          .fontSize(14)
          .fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .borderRadius(20)
          .padding({ left: 24, right: 24, top: 8, bottom: 8 })
          .onClick(() => this.submitReview())
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .margin({ top: 16 })
    }
    .width('80%')
    .padding(24)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
  }

  async submitReport() {
    if (!this.reportReason) {
      promptAction.showToast({ message: '请选择举报原因', duration: 2000 })
      return
    }
    const res = await socialApi.report('book', this.bookId, this.reportReason, this.reportDescription)
    if (res.code === 200) {
      promptAction.showToast({ message: '举报已提交', duration: 2000 })
      this.isReportDialogOpen = false
      this.reportReason = ''
      this.reportDescription = ''
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    } else {
      promptAction.showToast({ message: res.message || '举报失败', duration: 2000 })
    }
  }

  @Builder
  ReportDialog() {
    Column() {
      Text('举报书籍')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor('#1A1A2E')
        .margin({ bottom: 16 })

      Text('请选择举报原因：')
        .fontSize(14)
        .fontColor('#6B7A99')
        .alignSelf(ItemAlign.Start)
        .margin({ bottom: 8 })

      Column() {
        ForEach(this.reportReasons, (reason: string) => {
          Row() {
            Text(reason)
              .fontSize(14)
              .fontColor(this.reportReason === reason ? '#1E6FFF' : '#1A1A2E')
              .layoutWeight(1)
            if (this.reportReason === reason) {
              Text('✓')
                .fontSize(14)
                .fontColor('#1E6FFF')
            }
          }
          .width('100%')
          .padding(12)
          .backgroundColor(this.reportReason === reason ? '#E8F0FF' : '#F4F6FA')
          .borderRadius(8)
          .margin({ bottom: 8 })
          .onClick(() => { this.reportReason = reason })
        })
      }
      .width('100%')

      TextArea({ placeholder: '补充说明（选填）', text: $$this.reportDescription })
        .width('100%')
        .height(80)
        .backgroundColor('#F4F6FA')
        .borderRadius(8)
        .padding(12)
        .fontSize(14)
        .placeholderColor('#A0ABBE')
        .margin({ top: 8 })

      Row() {
        Button('取消')
          .fontSize(14)
          .fontColor('#6B7A99')
          .backgroundColor('#F4F6FA')
          .borderRadius(20)
          .padding({ left: 24, right: 24, top: 8, bottom: 8 })
          .onClick(() => {
            this.isReportDialogOpen = false
            this.reportReason = ''
            this.reportDescription = ''
          })

        Button('提交')
          .fontSize(14)
          .fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .borderRadius(20)
          .padding({ left: 24, right: 24, top: 8, bottom: 8 })
          .onClick(() => this.submitReport())
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      .margin({ top: 16 })
    }
    .width('80%')
    .padding(24)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('书籍详情')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('举报')
          .fontSize(14).fontColor('#E74C3C').padding(16)
          .onClick(() => { this.isReportDialogOpen = true })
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
        this.TabBar()

        if (this.activeTab === 'info') {
          this.InfoTab()
        } else if (this.activeTab === 'chapters') {
          this.ChaptersTab()
        } else {
          this.NotesTab()
        }

        // 底部操作栏
        Row() {
          if (this.isInShelf) {
            Text('已在书架')
              .layoutWeight(1).height(44).textAlign(TextAlign.Center)
              .fontSize(15).fontColor('#A0ABBE')
              .backgroundColor('#F4F6FA').borderRadius(22)
          } else {
            Text('加入书架')
              .layoutWeight(1).height(44).textAlign(TextAlign.Center)
              .fontSize(15).fontColor('#1E6FFF')
              .backgroundColor('#E8F0FF').borderRadius(22)
              .onClick(() => this.addToShelf())
          }

          Text('开始阅读')
            .layoutWeight(1).height(44).textAlign(TextAlign.Center)
            .fontSize(15).fontColor('#FFFFFF')
            .backgroundColor('#1E6FFF').borderRadius(22)
            .margin({ left: 12 })
            .onClick(() => {
              if (this.chapters.length > 0) {
                router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: this.bookId, chapterId: this.chapters[0].id } })
              } else {
                promptAction.showToast({ message: '暂无章节', duration: 2000 })
              }
            })
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 12, bottom: 24 })
        .backgroundColor('#FFFFFF')
        .border({ width: { top: 1 }, color: '#F0F3F8' })
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
    .bindSheet(this.isReviewDialogOpen, this.ReviewDialog(), {
      height: SheetSize.FIT_CONTENT,
      dragBar: false,
      onDisappear: () => {
        this.isReviewDialogOpen = false
      }
    })
    .bindSheet(this.isReportDialogOpen, this.ReportDialog(), {
      height: SheetSize.FIT_CONTENT,
      dragBar: false,
      onDisappear: () => {
        this.isReportDialogOpen = false
      }
    })
  }
}
