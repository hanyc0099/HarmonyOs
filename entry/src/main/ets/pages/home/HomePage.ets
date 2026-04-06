import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { BottomNav } from '../../components/BottomNav'
import { bookApi, HotBook, Journal, userApi, ReadingFriend } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

interface FriendItemData {
  name: string
  book: string
  avatar: string
}

interface JournalDisplay {
  id: number
  title: string
  desc: string
  cover: string
}

@Entry
@Component
struct HomePage {
  @State currentRoute: string = 'pages/home/HomePage'
  @State searchText: string = ''
  @State hotBooks: HotBook[] = []
  @State journals: JournalDisplay[] = []
  @State readingFriends: ReadingFriend[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    // 检查登录状态
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      // 未登录，跳转到登录页
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }
    this.loadData()
  }

  onPageShow() {
    // 页面显示时刷新数据
    const token: string | undefined = AppStorage.get('token')
    if (token && token.length > 0) {
      this.loadData()
    }
  }

  async loadData() {
    this.isLoading = true
    try {
      const booksRes = await bookApi.getHotBooks()
      if (booksRes.code === 200 && booksRes.data) {
        this.hotBooks = booksRes.data
        // 调试：打印第一本书的封面信息
        if (this.hotBooks.length > 0) {
          console.info('First book cover:', this.hotBooks[0].cover)
          console.info('First book title:', this.hotBooks[0].title)
        }
      } else if (booksRes.code === 401) {
        // 未授权，跳转到登录页
        promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
        return
      }

      const journalsRes = await bookApi.getJournals()
      if (journalsRes.code === 200 && journalsRes.data) {
        const displayJournals: JournalDisplay[] = []
        const slicedJournals = journalsRes.data.slice(0, 3)
        for (let i = 0; i < slicedJournals.length; i++) {
          const j = slicedJournals[i]
          displayJournals.push({
            id: j.id,
            title: j.title,
            desc: j.description || '精彩期刊内容',
            cover: j.cover || ''
          })
        }
        this.journals = displayJournals
      }

      // 加载书友在读
      const friendsRes = await userApi.getReadingFriends()
      if (friendsRes.code === 200 && friendsRes.data) {
        this.readingFriends = friendsRes.data
      }
    } catch (error) {
      console.error('Load home data error:', error)
      promptAction.showToast({ message: '加载失败，请检查网络', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  @Builder
  BookCard(item: HotBook) {
    Column() {
      Stack() {
        if (item.cover) {
          Image(httpClient.getMediaUrl(item.cover))
            .width(90)
            .height(120)
            .borderRadius(8)
            .objectFit(ImageFit.Cover)
        } else {
          Column()
            .width(90)
            .height(120)
            .borderRadius(8)
            .backgroundColor('#D0E4FF')
          Text(item.title.charAt(0))
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor('#1E6FFF')
        }
      }
      .margin({ bottom: 8 })

      Text(item.title)
        .fontSize(13)
        .fontWeight(FontWeight.Medium)
        .fontColor('#1A1A2E')
        .maxLines(1)
        .textOverflow({ overflow: TextOverflow.Ellipsis })
        .width(90)
      Text(item.author || '未知作者')
        .fontSize(11)
        .fontColor('#A0ABBE')
        .margin({ top: 2 })
        .width(90)
      Row() {
        Text('★')
          .fontSize(11)
          .fontColor('#F39C12')
        Text(item.rating ? item.rating.toString() : '8.0')
          .fontSize(11)
          .fontColor('#F39C12')
          .margin({ left: 2 })
        if (item.friendCount > 0) {
          Text(` · ${item.friendCount}位书友在读`)
            .fontSize(10)
            .fontColor('#1E6FFF')
            .margin({ left: 4 })
        }
      }
      .margin({ top: 4 })
      .width(90)
    }
    .alignItems(HorizontalAlign.Start)
    .margin({ right: 16 })
    .onClick(() => {
      router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: item.id } })
    })
  }

  @Builder
  JournalCard(item: JournalDisplay) {
    Row() {
      Image(item.cover ? httpClient.getMediaUrl(item.cover) : 'https://picsum.photos/seed/journal' + item.id + '/100/100')
        .width(48)
        .height(48)
        .borderRadius(10)
        .backgroundColor('#E8F0FF')
        .margin({ right: 12 })
      Column() {
        Text(item.title)
          .fontSize(14)
          .fontWeight(FontWeight.Medium)
          .fontColor('#1A1A2E')
        Text(item.desc)
          .fontSize(12)
          .fontColor('#A0ABBE')
          .margin({ top: 4 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
      Text('订阅')
        .fontSize(12)
        .fontColor('#1E6FFF')
        .border({ width: 1, color: '#1E6FFF' })
        .padding({ left: 12, right: 12, top: 4, bottom: 4 })
        .borderRadius(20)
        .onClick(() => this.handleSubscribe(item.id))
    }
    .width('100%')
    .padding({ top: 12, bottom: 12 })
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  FriendRow() {
    if (this.readingFriends.length > 0) {
      Scroll() {
        Row() {
          ForEach(this.readingFriends, (friend: ReadingFriend) => {
            this.FriendItem({
              name: friend.name,
              book: friend.book,
              avatar: friend.avatar
            })
          })
        }
        .width('100%')
        .padding({ left: 16 })
        .justifyContent(FlexAlign.Start)
      }
      .scrollable(ScrollDirection.Horizontal)
      .scrollBar(BarState.Off)
      .padding({ bottom: 16 })
      .align(Alignment.Start)
    } else {
      Row() {
        Text('暂无书友在读')
          .fontSize(14)
          .fontColor('#A0ABBE')
          .padding({ left: 16 })
      }
      .padding({ left: 16, bottom: 16 })
    }
  }

  getAvatarText(name: string): string {
    return name ? name.charAt(0) : '?'
  }

  @Builder
  FriendItem(item: FriendItemData) {
    Column() {
      if (item.avatar) {
        Image(httpClient.getMediaUrl(item.avatar))
          .width(44)
          .height(44)
          .borderRadius(22)
          .objectFit(ImageFit.Cover)
      } else {
        Text(this.getAvatarText(item.name))
          .width(44)
          .height(44)
          .borderRadius(22)
          .backgroundColor('#E8F0FF')
          .fontColor('#1E6FFF')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .textAlign(TextAlign.Center)
      }
      Text(item.name)
        .fontSize(11)
        .fontColor('#6B7A99')
        .margin({ top: 6 })
        .maxLines(1)
      Text(item.book)
        .fontSize(11)
        .fontColor('#1E6FFF')
        .margin({ top: 2 })
        .maxLines(1)
    }
    .alignItems(HorizontalAlign.Center)
    .margin({ right: 20 })
  }

  async handleSubscribe(journalId: number) {
    const res = await bookApi.subscribeJournal(journalId)
    if (res.code === 200) {
      promptAction.showToast({ message: res.message, duration: 2000 })
    } else if (res.code === 401) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
    }
  }

  build() {
    Column() {
      Row() {
        Text('文阅')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1E6FFF')
          .margin({ right: 12 })
        Row() {
          Text('🔍')
            .fontSize(14)
            .margin({ right: 6 })
          Text('搜索书名、作者...')
            .layoutWeight(1)
            .fontSize(14)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .height(36)
        .backgroundColor('#F4F6FA')
        .borderRadius(18)
        .padding({ left: 12, right: 12 })
        .onClick(() => {
          router.pushUrl({ url: 'pages/SearchPage' })
        })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 48, bottom: 12 })
      .backgroundColor('#FFFFFF')

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            Column() {
              Row() {
                Text('热门书籍')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#1A1A2E')
                Blank()
                Text('更多 >')
                  .fontSize(13)
                  .fontColor('#1E6FFF')
                  .onClick(() => {
                    router.pushUrl({ url: 'pages/BookListPage', params: { title: '热门书籍' } })
                  })
              }
              .width('100%')
              .padding({ left: 16, right: 16, top: 16, bottom: 12 })

              Scroll() {
                Row() {
                  ForEach(this.hotBooks, (item: HotBook) => {
                    this.BookCard(item)
                  })
                }
                .padding({ left: 16 })
              }
              .scrollable(ScrollDirection.Horizontal)
              .scrollBar(BarState.Off)
              .padding({ bottom: 16 })
            }
            .backgroundColor('#FFFFFF')
            .margin({ bottom: 8 })

            Column() {
              Row() {
                Text('书友在读')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#1A1A2E')
                Blank()
                Text('更多 >')
                  .fontSize(13)
                  .fontColor('#1E6FFF')
                  .onClick(() => {
                    router.pushUrl({ url: 'pages/FriendsPage' })
                  })
              }
              .width('100%')
              .padding({ left: 16, right: 16, top: 16, bottom: 12 })

              this.FriendRow()
            }
            .backgroundColor('#FFFFFF')
            .margin({ bottom: 8 })

            Column() {
              Row() {
                Text('期刊专栏')
                  .fontSize(16)
                  .fontWeight(FontWeight.Bold)
                  .fontColor('#1A1A2E')
                Blank()
                Text('更多 >')
                  .fontSize(13)
                  .fontColor('#1E6FFF')
              }
              .width('100%')
              .padding({ left: 16, right: 16, top: 16, bottom: 4 })

              Column() {
                ForEach(this.journals, (item: JournalDisplay) => {
                  this.JournalCard(item)
                })
              }
              .padding({ left: 16, right: 16, bottom: 8 })
            }
            .backgroundColor('#FFFFFF')
          }
          .width('100%')
        }
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
      }

      BottomNav({
        currentRoute: this.currentRoute,
        onTabChange: (route: string) => {
          this.currentRoute = route
          router.replaceUrl({ url: route })
        }
      })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F4F6FA')
  }
}
