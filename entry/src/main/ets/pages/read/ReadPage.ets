import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { bookApi, ChapterDetail } from '../../api/index'

interface ChapterItem {
  id: number
  title: string
  order_num: number
}

@Entry
@Component
struct ReadPage {
  @State bookId: number = 0
  @State chapterId: number = 0
  @State chapter: ChapterDetail | null = null
  @State fontSize: number = 16
  @State showChapterList: boolean = false
  @State isLoading: boolean = false
  @State chapters: ChapterItem[] = []
  @State showSettingPanel: boolean = false
  @State scrollOffset: number = 0
  @State isAtTop: boolean = true
  @State isAtBottom: boolean = false
  private scroller: Scroller = new Scroller()

  async aboutToAppear() {
    const params = router.getParams() as Record<string, number>
    if (params) {
      this.bookId = params.bookId || 0
      this.chapterId = params.chapterId || 0
      await this.loadChapters()
      await this.loadChapter()
    }
  }

  async loadChapters() {
    try {
      const res = await bookApi.getChapters(this.bookId)
      if (res.code === 200 && res.data) {
        const chapterItems: ChapterItem[] = []
        for (let i = 0; i < res.data.length; i++) {
          const c = res.data[i]
          chapterItems.push({
            id: c.id,
            title: c.title,
            order_num: c.order_num
          })
        }
        this.chapters = chapterItems
      }
    } catch (error) {
      console.error('Load chapters error:', error)
    }
  }

  async loadChapter() {
    if (!this.chapterId) {
      if (this.chapters.length === 0) {
        await this.loadChapters()
      }
      if (this.chapters.length > 0) {
        this.chapterId = this.chapters[0].id
      } else {
        promptAction.showToast({ message: '该书暂无章节', duration: 2000 })
        this.isLoading = false
        return
      }
    }

    this.isLoading = true
    try {
      const res = await bookApi.getChapterDetail(this.chapterId)
      if (res.code === 200 && res.data) {
        this.chapter = res.data
        this.saveProgress()
      } else {
        promptAction.showToast({ message: '章节加载失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Load chapter error:', error)
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  async saveProgress() {
    try {
      const progress = this.getProgress()
      await bookApi.saveProgress(this.bookId, this.chapterId, progress)
    } catch (error) {
      console.error('Save progress error:', error)
    }
  }

  async prevChapter() {
    const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId)
    if (currentIndex > 0) {
      this.chapterId = this.chapters[currentIndex - 1].id
      this.scroller.scrollToIndex(0)
      this.isAtTop = true
      this.isAtBottom = false
      await this.loadChapter()
    } else {
      promptAction.showToast({ message: '已经是第一章了', duration: 2000 })
    }
  }

  async nextChapter() {
    const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId)
    if (currentIndex < this.chapters.length - 1) {
      this.chapterId = this.chapters[currentIndex + 1].id
      this.scroller.scrollToIndex(0)
      this.isAtTop = true
      this.isAtBottom = false
      await this.loadChapter()
    } else {
      promptAction.showToast({ message: '已经是最后一章了', duration: 2000 })
    }
  }

  selectChapter(chapterId: number) {
    this.chapterId = chapterId
    this.showChapterList = false
    this.loadChapter()
  }

  getProgress(): number {
    const currentIndex = this.chapters.findIndex(c => c.id === this.chapterId)
    if (this.chapters.length === 0) return 0
    return Math.round((currentIndex + 1) / this.chapters.length * 100)
  }

  @Builder
  ChapterListDrawer() {
    Column() {
      Row() {
        Text('目录')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1)
        Text('✕')
          .fontSize(20).fontColor('#6B7A99')
          .onClick(() => { this.showChapterList = false })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 48, bottom: 16 })
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          ForEach(this.chapters, (c: ChapterItem, index: number) => {
            Row() {
              Text(`${index + 1}. ${c.title}`)
                .fontSize(14)
                .fontColor(c.id === this.chapterId ? '#1E6FFF' : '#1A1A2E')
                .fontWeight(c.id === this.chapterId ? FontWeight.Bold : FontWeight.Normal)
                .layoutWeight(1)
              if (c.id === this.chapterId) {
                Text('当前')
                  .fontSize(11).fontColor('#1E6FFF')
                  .backgroundColor('#E8F0FF')
                  .padding({ left: 6, right: 6, top: 2, bottom: 2 })
                  .borderRadius(4)
              }
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 14, bottom: 14 })
            .border({ width: { bottom: 1 }, color: '#F0F3F8' })
            .backgroundColor(c.id === this.chapterId ? '#F4F6FA' : '#FFFFFF')
            .onClick(() => this.selectChapter(c.id))
          })
        }
      }
      .layoutWeight(1)
      .scrollBar(BarState.Off)
    }
    .width('80%')
    .height('100%')
    .backgroundColor('#FFFFFF')
    .position({ x: 0, y: 0 })
  }

  @Builder
  SettingPanel() {
    Column() {
      Blank()
        .layoutWeight(1)
        .onClick(() => { this.showSettingPanel = false })

      Column() {
        Text('阅读设置')
          .fontSize(15).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .margin({ bottom: 20 })

        // 字体大小设置
        Row() {
          Text('字体大小')
            .fontSize(14).fontColor('#6B7A99').layoutWeight(1)
          Row() {
            Text('A-')
              .fontSize(14).fontColor('#1E6FFF')
              .padding(10)
              .onClick(() => {
                if (this.fontSize > 12) {
                  this.fontSize -= 2
                }
              })
            Text(this.fontSize + 'px')
              .fontSize(14).fontColor('#1A1A2E').width(50).textAlign(TextAlign.Center)
            Text('A+')
              .fontSize(14).fontColor('#1E6FFF')
              .padding(10)
              .onClick(() => {
                if (this.fontSize < 24) {
                  this.fontSize += 2
                }
              })
          }
        }
        .width('100%').margin({ bottom: 20 })

        // 章节导航
        Row() {
          Text('上一章')
            .layoutWeight(1).height(44).textAlign(TextAlign.Center)
            .fontSize(14).fontColor('#6B7A99')
            .backgroundColor('#F4F6FA').borderRadius(8)
            .onClick(() => this.prevChapter())
          Text('下一章')
            .layoutWeight(1).height(44).textAlign(TextAlign.Center)
            .fontSize(14).fontColor('#FFFFFF')
            .backgroundColor('#1E6FFF').borderRadius(8)
            .margin({ left: 12 })
            .onClick(() => this.nextChapter())
        }
        .width('100%')
      }
      .width('100%')
      .padding(24)
      .backgroundColor('#FFFFFF')
      .borderRadius({ topLeft: 16, topRight: 16 })
    }
    .width('100%').height('100%')
    .backgroundColor('rgba(0,0,0,0.3)')
    .position({ x: 0, y: 0 })
    .zIndex(10)
  }

  build() {
    Stack() {
      Column() {
        // 顶部栏
        Row() {
          Text('←')
            .fontSize(20).fontColor('#1A1A2E').padding(16)
            .onClick(() => { router.back() })
          Text(this.chapter?.title || '加载中...')
            .fontSize(16).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
            .layoutWeight(1).textAlign(TextAlign.Center)
            .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
          Row() {
            Text('⚙')
              .fontSize(18).fontColor('#6B7A99').padding({ right: 12 })
              .onClick(() => { this.showSettingPanel = true })
            Text('☰')
              .fontSize(20).fontColor('#1A1A2E').padding(16)
              .onClick(() => { this.showChapterList = true })
          }
        }
        .width('100%')
        .backgroundColor('#FFFFFF')
        .border({ width: { bottom: 1 }, color: '#F0F3F8' })

        if (this.isLoading) {
          Column() {
            Text('加载中...')
              .fontSize(14).fontColor('#A0ABBE')
          }
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          // 正文区域 - 同时支持上下滚动和左右滑动切换章节
          Scroll(this.scroller) {
            Column() {
              Text(this.chapter?.content || '暂无内容')
                .fontSize(this.fontSize)
                .fontColor('#2C2C3E')
                .lineHeight(this.fontSize * 1.9)
                .width('100%')
                .padding({ left: 24, right: 24, top: 12, bottom: 40 })
            }
          }
          .width('100%').layoutWeight(1)
          .scrollBar(BarState.Off)
          .onScroll(() => {
            const offset = this.scroller.currentOffset()
            this.isAtTop = offset.yOffset <= 10
          })
          .onScrollEnd(() => {
            const offset = this.scroller.currentOffset()
            // 滚动结束后，如果偏移量没有变化，说明到达边界
            if (this.scrollOffset === offset.yOffset && offset.yOffset > 10) {
              this.isAtBottom = true
            }
            this.scrollOffset = offset.yOffset
          })
          .parallelGesture(
            PanGesture({ direction: PanDirection.Horizontal, distance: 30 })
              .onActionEnd((event: GestureEvent) => {
                const offsetX = event.offsetX
                if (offsetX > 60) {
                  this.prevChapter()
                } else if (offsetX < -60) {
                  this.nextChapter()
                }
              })
          )
          .parallelGesture(
            PanGesture({ direction: PanDirection.Vertical, distance: 30 })
              .onActionEnd((event: GestureEvent) => {
                const offsetY = event.offsetY
                // 在顶部向上滑动 -> 上一章
                if (this.isAtTop && offsetY > 50) {
                  this.prevChapter()
                }
                // 在底部向下滑动 -> 下一章
                else if (this.isAtBottom && offsetY < -50) {
                  this.nextChapter()
                }
              })
          )
        }

        // 底部栏
        Column() {
          Row() {
            Text(`${this.getProgress()}%`)
              .fontSize(11).fontColor('#A0ABBE')
            Blank()
            Text(`第${this.chapters.findIndex(c => c.id === this.chapterId) + 1}章 / 共${this.chapters.length}章`)
              .fontSize(11).fontColor('#A0ABBE')
          }
          .width('100%').padding({ left: 16, right: 16, bottom: 6 })

          Stack({ alignContent: Alignment.Start }) {
            Row()
              .width('100%').height(3)
              .backgroundColor('#E8F0FF').borderRadius(2)
            Row()
              .width(this.getProgress() + '%').height(3)
              .backgroundColor('#1E6FFF').borderRadius(2)
          }
          .width('100%').padding({ left: 16, right: 16, bottom: 12 })

          Row() {
            Text('目录')
              .fontSize(12).fontColor('#6B7A99')
              .onClick(() => { this.showChapterList = true })
            Blank().layoutWeight(1)
            Text('设置')
              .fontSize(12).fontColor('#6B7A99')
              .onClick(() => { this.showSettingPanel = true })
          }
          .width('100%')
          .padding({ left: 24, right: 24, top: 8, bottom: 8 })
        }
        .backgroundColor('#FFFFFF')
        .border({ width: { top: 1 }, color: '#F0F3F8' })
      }
      .width('100%').height('100%')
      .backgroundColor('#FAFBFF')

      if (this.showSettingPanel) {
        this.SettingPanel()
      }

      if (this.showChapterList) {
        Column() {
          Row() {
            Blank()
              .layoutWeight(1)
              .backgroundColor('rgba(0,0,0,0.5)')
              .onClick(() => { this.showChapterList = false })
            this.ChapterListDrawer()
          }
          .width('100%').height('100%')
        }
        .position({ x: 0, y: 0 })
        .zIndex(20)
      }
    }
    .width('100%').height('100%')
  }
}
