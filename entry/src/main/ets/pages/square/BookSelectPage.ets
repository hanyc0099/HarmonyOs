import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { bookApi, HotBook } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

interface SimpleBook {
  id: number
  title: string
  author: string
  category: string
}

@Entry
@Component
struct BookSelectPage {
  @State books: HotBook[] = []
  @State isLoading: boolean = false
  @State searchKeyword: string = ''
  @State selectedBookId: number | undefined = undefined

  aboutToAppear() {
    this.loadBooks()
  }

  async loadBooks() {
    this.isLoading = true
    try {
      const res = await bookApi.getHotBooks()
      if (res.code === 200 && res.data) {
        this.books = res.data
      }
    } catch (err) {
      console.error('Load books error:', err)
    } finally {
      this.isLoading = false
    }
  }

  async searchBooks() {
    if (!this.searchKeyword.trim()) {
      this.loadBooks()
      return
    }
    this.isLoading = true
    try {
      const res = await bookApi.searchBooks(this.searchKeyword)
      if (res.code === 200 && res.data) {
        this.books = res.data.map((book): HotBook => ({
          id: book.id,
          title: book.title,
          author: book.author.nickname,
          cover: book.cover,
          category: book.category,
          rating: 0,
          readCount: '0',
          friendCount: 0
        }))
      }
    } catch (err) {
      console.error('Search books error:', err)
    } finally {
      this.isLoading = false
    }
  }

  confirmSelection() {
    if (this.selectedBookId === undefined) {
      promptAction.showToast({ message: '请选择一本书', duration: 2000 })
      return
    }
    const selectedBook = this.books.find(b => b.id === this.selectedBookId)
    if (selectedBook) {
      const eventHub = getContext(this).eventHub
      eventHub.emit('bookSelected', selectedBook)
      router.back()
    }
  }

  @Builder
  BookItem(book: HotBook) {
    Row() {
      Stack() {
        if (book.cover) {
          Image(httpClient.getMediaUrl(book.cover))
            .width(60).height(80)
            .borderRadius(4)
            .objectFit(ImageFit.Cover)
        } else {
          Column()
            .width(60).height(80)
            .borderRadius(4)
            .backgroundColor('#D0E4FF')
          Text(book.title ? book.title.charAt(0) : '?')
            .fontSize(20).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
        }
      }
      .margin({ right: 12 })

      Column() {
        Text(book.title)
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
        Text(book.author || '未知作者')
          .fontSize(13).fontColor('#6B7A99')
          .margin({ top: 4 })
        Text(book.category || '其他')
          .fontSize(12).fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .padding({ left: 6, right: 6, top: 2, bottom: 2 })
          .borderRadius(4)
          .margin({ top: 6 })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      if (this.selectedBookId === book.id) {
        Text('✓')
          .fontSize(20).fontColor('#1E6FFF')
          .width(28).height(28)
          .border({ width: 2, color: '#1E6FFF' })
          .borderRadius(14)
          .textAlign(TextAlign.Center)
      } else {
        Column()
          .width(28).height(28)
          .border({ width: 1, color: '#D0D8E8' })
          .borderRadius(14)
      }
    }
    .width('100%')
    .padding(12)
    .backgroundColor('#FFFFFF')
    .borderRadius(8)
    .margin({ bottom: 8 })
    .onClick(() => {
      this.selectedBookId = book.id
    })
  }

  build() {
    Column() {
      Row() {
        Text('✕')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('选择书籍')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('确定')
          .fontSize(15).fontColor(this.selectedBookId !== undefined ? '#1E6FFF' : '#A0ABBE')
          .padding(16)
          .enabled(this.selectedBookId !== undefined)
          .onClick(() => this.confirmSelection())
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Row() {
        TextInput({ placeholder: '搜索书籍...', text: this.searchKeyword })
          .layoutWeight(1).height(40).fontSize(14)
          .placeholderColor('#A0ABBE')
          .backgroundColor('#F4F6FA').borderRadius(20)
          .padding({ left: 16, right: 16 })
          .onChange((v: string) => { this.searchKeyword = v })
          .onSubmit(() => this.searchBooks())

        Text('搜索')
          .fontSize(14).fontColor('#1E6FFF')
          .padding({ left: 12, right: 12 })
          .onClick(() => this.searchBooks())
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 12 })
      .backgroundColor('#FFFFFF')

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.books.length === 0) {
        Column() {
          Text('暂无书籍')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.books, (book: HotBook) => {
              this.BookItem(book)
            })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 8, bottom: 16 })
          .alignItems(HorizontalAlign.Start)
        }
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
        .layoutWeight(1)
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
