import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { bookApi, Book } from '../api/index'
import { httpClient } from '../api/HttpClient'

interface BookListItem {
  id: number
  title: string
  author_name: string
  cover: string
  description: string
  category: string
  word_count: number
  rating: number
}

@Entry
@Component
struct BookListPage {
  @State books: BookListItem[] = []
  @State isLoading: boolean = false
  @State pageTitle: string = '书籍列表'

  aboutToAppear() {
    const params: Record<string, string> = router.getParams() as Record<string, string>
    if (params && params['title']) {
      this.pageTitle = params['title']
    }
    this.loadBooks()
  }

  async loadBooks() {
    this.isLoading = true
    try {
      const res = await bookApi.getBookList(undefined, undefined)
      if (res.code === 200 && res.data) {
        const mappedBooks: BookListItem[] = []
        for (let i = 0; i < res.data.length; i++) {
          const book = res.data[i]
          mappedBooks.push({
            id: book.id,
            title: book.title,
            author_name: book.author_name || book.author?.nickname || '未知作者',
            cover: book.cover,
            description: book.description,
            category: book.category,
            word_count: book.word_count,
            rating: book.rating || 8.0
          })
        }
        this.books = mappedBooks
      }
    } catch (error) {
      console.error('Load books error:', error)
      promptAction.showToast({ message: '加载失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  @Builder
  BookCard(book: BookListItem) {
    Row() {
      Stack() {
        if (book.cover) {
          Image(httpClient.getMediaUrl(book.cover))
            .width(80)
            .height(110)
            .borderRadius(8)
            .objectFit(ImageFit.Cover)
        } else {
          Column()
            .width(80)
            .height(110)
            .borderRadius(8)
            .backgroundColor('#D0E4FF')
          Text(book.title ? book.title.charAt(0) : '?')
            .fontSize(28)
            .fontWeight(FontWeight.Bold)
            .fontColor('#1E6FFF')
        }
      }
      .margin({ right: 14 })

      Column() {
        Text(book.title || '未知书名')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#1A1A2E')
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text(book.author_name || '未知作者')
          .fontSize(13)
          .fontColor('#6B7A99')
          .margin({ top: 6 })

        Row() {
          Text(book.category || '其他')
            .fontSize(11)
            .fontColor('#1E6FFF')
            .backgroundColor('#E8F0FF')
            .padding({ left: 8, right: 8, top: 3, bottom: 3 })
            .borderRadius(4)

          if (book.word_count > 0) {
            Text(book.word_count + '字')
              .fontSize(11)
              .fontColor('#A0ABBE')
              .margin({ left: 8 })
          }
        }
        .margin({ top: 8 })

        Row() {
          Text('★')
            .fontSize(11)
            .fontColor('#F39C12')
          Text(book.rating ? book.rating.toString() : '8.0')
            .fontSize(11)
            .fontColor('#F39C12')
            .margin({ left: 2 })
        }
        .margin({ top: 6 })

        Text(book.description || '暂无简介')
          .fontSize(12)
          .fontColor('#A0ABBE')
          .margin({ top: 6 })
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 10 })
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
    .onClick(() => {
      router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: book.id } })
    })
  }

  build() {
    Column() {
      // 顶部导航
      Row() {
        Row() {
          Text('←')
            .fontSize(24)
            .fontColor('#1A1A2E')
        }
        .padding(12)
        .onClick(() => {
          router.back()
        })

        Text(this.pageTitle)
          .fontSize(18)
          .fontColor('#1A1A2E')
          .fontWeight(FontWeight.Medium)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Text('')
          .width(40)
      }
      .width('100%')
      .padding({ left: 4, right: 4, top: 48, bottom: 12 })
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(40)
            .height(40)
            .color('#1E6FFF')
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
            .margin({ top: 12 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.books.length === 0) {
        Column() {
          Text('暂无书籍')
            .fontSize(16)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.books, (book: BookListItem) => {
              this.BookCard(book)
            })
          }
          .width('100%')
          .padding({ left: 12, right: 12, top: 12, bottom: 12 })
          .alignItems(HorizontalAlign.Start)
        }
        .scrollBar(BarState.Off)
        .layoutWeight(1)
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F4F6FA')
  }
}
