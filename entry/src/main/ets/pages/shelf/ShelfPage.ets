import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { BottomNav } from '../../components/BottomNav'
import { bookApi, ShelfBook } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct ShelfPage {
  @State currentRoute: string = 'pages/shelf/ShelfPage'
  @State activeTab: string = 'reading'
  @State books: ShelfBook[] = []
  @State isLoading: boolean = false
  @State readingCount: number = 0
  @State finishedCount: number = 0

  private tabs: string[] = ['reading', 'finished']
  private tabLabels: Map<string, string> = new Map([
    ['reading', '在读'],
    ['finished', '已读']
  ])

  aboutToAppear() {
    // 检查登录状态
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      // 未登录，跳转到登录页
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }
    // 获取传入的参数，设置默认标签
    const params: Record<string, string> = router.getParams() as Record<string, string>
    if (params && params['tab']) {
      this.activeTab = params['tab']
    }
    this.loadShelf()
  }

  // 页面显示时刷新数据（从其他页面返回时）
  onPageShow() {
    this.loadShelf()
  }

  async loadShelf() {
    this.isLoading = true
    try {
      // 加载当前标签的书籍
      const res = await bookApi.getShelf(this.activeTab)
      if (res.code === 200 && res.data) {
        this.books = res.data
      } else {
        this.books = []
        // 如果返回401，说明未登录
        if (res.code === 401) {
          promptAction.showToast({ message: '请先登录', duration: 2000 })
          router.replaceUrl({ url: 'pages/LoginPage' })
          return
        }
      }

      // 同时加载两个状态的数量用于标签显示
      const readingRes = await bookApi.getShelf('reading')
      const finishedRes = await bookApi.getShelf('finished')
      this.readingCount = readingRes.code === 200 && readingRes.data ? readingRes.data.length : 0
      this.finishedCount = finishedRes.code === 200 && finishedRes.data ? finishedRes.data.length : 0
    } catch (error) {
      console.error('Load shelf error:', error)
      this.books = []
    } finally {
      this.isLoading = false
    }
  }

  onTabChange(tab: string) {
    this.activeTab = tab
    this.loadShelf()
  }

  getTabCount(tab: string): number {
    if (tab === 'reading') {
      return this.readingCount
    } else if (tab === 'finished') {
      return this.finishedCount
    }
    return 0
  }

  @Builder
  TabBar() {
    Row() {
      ForEach(this.tabs, (tab: string) => {
        Column() {
          Text(this.tabLabels.get(tab) || '')
            .fontSize(15)
            .fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99')
            .fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal)
          Text(this.getTabCount(tab).toString())
            .fontSize(11)
            .fontColor(this.activeTab === tab ? '#1E6FFF' : '#A0ABBE')
            .margin({ top: 2 })
        }
        .layoutWeight(1)
        .padding({ top: 12, bottom: 12 })
        .alignItems(HorizontalAlign.Center)
        .border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' })
        .onClick(() => this.onTabChange(tab))
      })
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  BookItem(item: ShelfBook) {
    Row() {
      Stack() {
        if (item.cover) {
          Image(httpClient.getMediaUrl(item.cover))
            .width(60).height(80)
            .borderRadius(6)
            .objectFit(ImageFit.Cover)
        } else {
          Column()
            .width(60).height(80)
            .borderRadius(6)
            .backgroundColor('#D0E4FF')
          Text(item.title ? item.title.charAt(0) : '?')
            .fontSize(22).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
        }
      }
      .margin({ right: 14 })

      Column() {
        Text(item.title || '未知书籍')
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
        Text((item.author_name || '未知作者') + ' · ' + (item.category || '其他'))
          .fontSize(12).fontColor('#A0ABBE').margin({ top: 4 })

        if (item.shelf_status === 'reading') {
          Column() {
            Row() {
              Text('已读 ' + Math.round(item.progress || 0) + '%')
                .fontSize(11).fontColor('#6B7A99')
              Blank()
              Text('上次：' + (item.last_read || '未知'))
                .fontSize(11).fontColor('#A0ABBE')
            }
            .width('100%').margin({ top: 8, bottom: 4 })

            Stack({ alignContent: Alignment.Start }) {
              Row()
                .width('100%').height(4)
                .backgroundColor('#E8F0FF').borderRadius(2)
              Row()
                .width((item.progress || 0) + '%').height(4)
                .backgroundColor('#1E6FFF').borderRadius(2)
            }
            .width('100%')
          }
        } else if (item.shelf_status === 'finished') {
          Text('已读完 · ' + (item.last_read || '未知'))
            .fontSize(12).fontColor('#27AE60').margin({ top: 8 })
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      if (item.shelf_status === 'reading') {
        Text('继续读')
          .fontSize(13).fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .padding({ left: 14, right: 14, top: 6, bottom: 6 })
          .borderRadius(20)
          .onClick(() => {
            if (item.chapter_id) {
              router.pushUrl({ url: 'pages/read/ReadPage', params: { bookId: item.book_id, chapterId: item.chapter_id } })
            } else {
              // 没有章节ID，跳转到书籍详情页
              router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: item.book_id } })
            }
          })
      } else if (item.shelf_status === 'finished') {
        // 已读状态也可以点击重读
        Text('重读')
          .fontSize(13).fontColor('#27AE60')
          .border({ width: 1, color: '#27AE60' })
          .padding({ left: 14, right: 14, top: 6, bottom: 6 })
          .borderRadius(20)
          .onClick(() => {
            router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: item.book_id } })
          })
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
    .alignItems(VerticalAlign.Center)
  }

  build() {
    Column() {
      Row() {
        Text('我的书架')
          .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 12 })
      .backgroundColor('#FFFFFF')

      this.TabBar()

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.books.length === 0) {
        Column() {
          Text('暂无书籍')
            .fontSize(14)
            .fontColor('#A0ABBE')
          Text('去首页发现好书吧')
            .fontSize(12)
            .fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List({ space: 10 }) {
          ForEach(this.books, (item: ShelfBook) => {
            ListItem() {
              this.BookItem(item)
            }
          })
        }
        .padding({ left: 12, right: 12, top: 8, bottom: 12 })
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
        .layoutWeight(1)
      }

      BottomNav({
        currentRoute: this.currentRoute,
        onTabChange: (route: string) => {
          this.currentRoute = route
          router.replaceUrl({ url: route })
        }
      })
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
