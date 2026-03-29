import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { bookApi, Book } from '../api/index'

@Entry
@Component
struct SearchPage {
  @State searchText: string = ''
  @State searchHistory: string[] = []
  @State hotKeywords: string[] = ['科幻', '三体', '历史', '言情', '悬疑', '武侠']
  @State searchResults: Book[] = []
  @State isSearching: boolean = false
  @State hasSearched: boolean = false

  aboutToAppear() {
    // 加载搜索历史
    const history: string[] = AppStorage.get('searchHistory') || []
    this.searchHistory = history
  }

  async doSearch(keyword: string = this.searchText) {
    if (!keyword.trim()) {
      promptAction.showToast({ message: '请输入搜索关键词', duration: 2000 })
      return
    }

    this.searchText = keyword
    this.isSearching = true
    this.hasSearched = true

    try {
      const res = await bookApi.getBookList(undefined, keyword)
      if (res.code === 200 && res.data) {
        this.searchResults = res.data
      } else {
        this.searchResults = []
      }

      // 保存搜索历史
      this.saveSearchHistory(keyword)
    } catch (error) {
      console.error('Search error:', error)
      this.searchResults = []
    } finally {
      this.isSearching = false
    }
  }

  saveSearchHistory(keyword: string) {
    // 去重并限制数量
    const newHistory = [keyword, ...this.searchHistory.filter(h => h !== keyword)].slice(0, 10)
    this.searchHistory = newHistory
    AppStorage.setOrCreate('searchHistory', newHistory)
  }

  clearHistory() {
    this.searchHistory = []
    AppStorage.delete('searchHistory')
  }

  @Builder
  SearchBar() {
    Row() {
      Text('←')
        .fontSize(20).fontColor('#1A1A2E').padding(12)
        .onClick(() => { router.back() })

      Row() {
        Text('🔍')
          .fontSize(14).margin({ right: 8 })
        TextInput({ placeholder: '搜索书名、作者...', text: this.searchText })
          .layoutWeight(1).height(40).fontSize(14)
          .placeholderColor('#A0ABBE')
          .backgroundColor('transparent')
          .onChange((v: string) => { this.searchText = v })
          .onSubmit(() => this.doSearch())

        if (this.searchText.length > 0) {
          Text('✕')
            .fontSize(14).fontColor('#A0ABBE')
            .onClick(() => { this.searchText = '' })
        }
      }
      .layoutWeight(1)
      .height(40)
      .backgroundColor('#F4F6FA')
      .borderRadius(20)
      .padding({ left: 12, right: 12 })

      Text('搜索')
        .fontSize(14).fontColor('#1E6FFF')
        .padding(12)
        .onClick(() => this.doSearch())
    }
    .width('100%')
    .padding({ left: 4, right: 4, top: 48, bottom: 12 })
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  BookItem(book: Book) {
    Row() {
      Stack() {
        Column()
          .width(70).height(100)
          .borderRadius(6)
          .backgroundColor('#D0E4FF')
        Text(book.title ? book.title.charAt(0) : '?')
          .fontSize(24).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
      }
      .margin({ right: 12 })

      Column() {
        Text(book.title || '未知书名')
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
        Text(book.author?.nickname || '未知作者')
          .fontSize(13).fontColor('#6B7A99').margin({ top: 4 })
        Text(book.category || '其他')
          .fontSize(12).fontColor('#1E6FFF')
          .backgroundColor('#E8F0FF')
          .padding({ left: 6, right: 6, top: 2, bottom: 2 })
          .borderRadius(4)
          .margin({ top: 8 })
        Text(book.description || '暂无简介')
          .fontSize(12).fontColor('#A0ABBE')
          .margin({ top: 6 })
          .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
    .onClick(() => {
      router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: book.id } })
    })
  }

  build() {
    Column() {
      this.SearchBar()

      if (this.isSearching) {
        Column() {
          Text('搜索中...')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.hasSearched) {
        // 搜索结果
        if (this.searchResults.length === 0) {
          Column() {
            Text('未找到相关书籍')
              .fontSize(14).fontColor('#A0ABBE')
          }
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          Scroll() {
            Column() {
              Text(`找到 ${this.searchResults.length} 本相关书籍`)
                .fontSize(13).fontColor('#A0ABBE')
                .padding({ left: 16, top: 12, bottom: 8 })
                .width('100%')

              ForEach(this.searchResults, (book: Book) => {
                this.BookItem(book)
              })
            }
          }
          .layoutWeight(1)
          .scrollBar(BarState.Off)
          .backgroundColor('#F4F6FA')
        }
      } else {
        // 搜索历史和热门搜索
        Scroll() {
          Column() {
            // 搜索历史
            if (this.searchHistory.length > 0) {
              Column() {
                Row() {
                  Text('搜索历史')
                    .fontSize(14).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
                    .layoutWeight(1)
                  Text('清空')
                    .fontSize(13).fontColor('#A0ABBE')
                    .onClick(() => this.clearHistory())
                }
                .width('100%').margin({ bottom: 12 })

                Flex({ wrap: FlexWrap.Wrap }) {
                  ForEach(this.searchHistory, (keyword: string) => {
                    Text(keyword)
                      .fontSize(13).fontColor('#6B7A99')
                      .backgroundColor('#F4F6FA')
                      .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                      .borderRadius(16)
                      .margin({ right: 8, bottom: 8 })
                      .onClick(() => this.doSearch(keyword))
                  })
                }
              }
              .width('100%')
              .padding(16)
              .backgroundColor('#FFFFFF')
              .margin({ bottom: 8 })
            }

            // 热门搜索
            Column() {
              Text('热门搜索')
                .fontSize(14).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
                .width('100%')
                .margin({ bottom: 12 })

              Flex({ wrap: FlexWrap.Wrap }) {
                ForEach(this.hotKeywords, (keyword: string, index: number) => {
                  Row() {
                    Text(`${index + 1}`)
                      .fontSize(11).fontColor(index < 3 ? '#E74C3C' : '#A0ABBE')
                      .width(18)
                    Text(keyword)
                      .fontSize(13).fontColor('#1A1A2E')
                  }
                  .backgroundColor('#F4F6FA')
                  .padding({ left: 12, right: 12, top: 6, bottom: 6 })
                  .borderRadius(16)
                  .margin({ right: 8, bottom: 8 })
                  .onClick(() => this.doSearch(keyword))
                })
              }
            }
            .width('100%')
            .padding(16)
            .backgroundColor('#FFFFFF')
          }
          .width('100%')
        }
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
