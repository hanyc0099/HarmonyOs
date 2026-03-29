import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { socialApi, Book } from '../../api/index'

@Entry
@Component
struct CreateNotePage {
  @State content: string = ''
  @State noteType: string = 'note' // note, review, post
  @State bookId: number | undefined = undefined
  @State selectedBook: Book | null = null
  @State isSubmitting: boolean = false

  private typeLabels: Map<string, string> = new Map([
    ['note', '读书笔记'],
    ['review', '书评'],
    ['post', '求书帖']
  ])

  aboutToAppear() {
    // 监听书籍选择事件
    const eventHub = getContext(this).eventHub
    eventHub.on('bookSelected', (book: Book) => {
      this.selectedBook = book
      this.bookId = book.id
    })
  }

  async submitNote() {
    if (!this.content.trim()) {
      promptAction.showToast({ message: '请输入内容', duration: 2000 })
      return
    }

    this.isSubmitting = true
    try {
      const res = await socialApi.createNote(this.content, this.noteType, this.bookId)
      if (res.code === 200) {
        promptAction.showToast({ message: '发布成功', duration: 2000 })
        router.back()
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        promptAction.showToast({ message: res.message || '发布失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Submit note error:', error)
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isSubmitting = false
    }
  }

  @Builder
  TypeSelector() {
    Row() {
      ForEach(['note', 'review', 'post'], (type: string) => {
        Text(this.typeLabels.get(type) || type)
          .fontSize(13)
          .fontColor(this.noteType === type ? '#1E6FFF' : '#6B7A99')
          .backgroundColor(this.noteType === type ? '#E8F0FF' : '#F4F6FA')
          .padding({ left: 14, right: 14, top: 6, bottom: 6 })
          .borderRadius(16)
          .margin({ right: 8 })
          .onClick(() => { this.noteType = type })
      })
    }
    .width('100%')
    .margin({ bottom: 16 })
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('✕')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('发布')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text(this.isSubmitting ? '发布中...' : '发布')
          .fontSize(15).fontColor(this.content ? '#1E6FFF' : '#A0ABBE')
          .padding(16)
          .enabled(!this.isSubmitting && !!this.content)
          .onClick(() => this.submitNote())
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          this.TypeSelector()

          TextArea({ placeholder: '分享你的阅读感悟...', text: this.content })
            .width('100%')
            .height(200)
            .fontSize(15)
            .fontColor('#1A1A2E')
            .placeholderColor('#A0ABBE')
            .backgroundColor('#F4F6FA')
            .borderRadius(12)
            .padding(16)
            .onChange((v: string) => { this.content = v })

          Text(`${this.content.length}/500`)
            .fontSize(12)
            .fontColor(this.content.length > 500 ? '#E74C3C' : '#A0ABBE')
            .alignSelf(ItemAlign.End)
            .margin({ top: 8, right: 4 })

          // 添加书籍选项
          Column() {
            Text('关联书籍（可选）')
              .fontSize(14).fontColor('#6B7A99')
              .margin({ bottom: 12 })

            if (this.selectedBook) {
              // 显示已选中的书籍
              Row() {
                Stack() {
                  Column()
                    .width(40).height(56)
                    .borderRadius(4)
                    .backgroundColor('#D0E4FF')
                  Text(this.selectedBook.title ? this.selectedBook.title.charAt(0) : '?')
                    .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
                }
                .margin({ right: 12 })

                Column() {
                  Text(this.selectedBook.title)
                    .fontSize(14).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
                    .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
                  Text(this.selectedBook.author?.nickname || '未知作者')
                    .fontSize(12).fontColor('#6B7A99')
                    .margin({ top: 4 })
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Start)

                Text('✕')
                  .fontSize(16).fontColor('#A0ABBE')
                  .onClick(() => {
                    this.selectedBook = null
                    this.bookId = undefined
                  })
              }
              .width('100%')
              .padding(12)
              .backgroundColor('#F4F6FA')
              .borderRadius(8)
              .onClick(() => {
                router.pushUrl({ url: 'pages/square/BookSelectPage' })
              })
            } else {
              Row() {
                Text('+ 选择书籍')
                  .fontSize(14).fontColor('#1E6FFF')
                  .padding({ left: 16, right: 16, top: 10, bottom: 10 })
                  .border({ width: 1, color: '#1E6FFF' })
                  .borderRadius(8)
              }
              .onClick(() => {
                router.pushUrl({ url: 'pages/square/BookSelectPage' })
              })
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ top: 16 })
          .alignItems(HorizontalAlign.Start)
        }
        .width('100%')
        .padding(16)
        .alignItems(HorizontalAlign.Start)
      }
      .scrollBar(BarState.Off)
      .backgroundColor('#F4F6FA')
    }
    .width('100%').height('100%')
  }
}
