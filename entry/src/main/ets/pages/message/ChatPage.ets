import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, Message, User } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct ChatPage {
  @State userId: number = 0
  @State nickname: string = ''
  @State messages: Message[] = []
  @State inputText: string = ''
  @State isLoading: boolean = false
  @State currentUser: User | null = null

  aboutToAppear() {
    const params = router.getParams() as Record<string, string | number>
    if (params) {
      this.userId = params.userId as number || 0
      this.nickname = params.nickname as string || ''
      this.loadMessages()
      // 获取当前用户信息
      const user: User | undefined = AppStorage.get('user')
      if (user) {
        this.currentUser = user
      }
    }
  }

  async loadMessages() {
    this.isLoading = true
    try {
      const res = await userApi.getMessages(this.userId)
      if (res.code === 200 && res.data) {
        this.messages = res.data
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      }
    } catch (error) {
      console.error('Load messages error:', error)
    } finally {
      this.isLoading = false
    }
  }

  async sendMessage() {
    if (!this.inputText.trim()) {
      return
    }

    const content = this.inputText.trim()
    this.inputText = ''

    try {
      const res = await userApi.sendMessage(this.userId, content, 'text')
      if (res.code === 200) {
        this.loadMessages()
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        promptAction.showToast({ message: res.message || '发送失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Send message error:', error)
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    }
  }

  formatTime(timeStr: string): string {
    const date = new Date(timeStr)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }

  isSelfMessage(item: Message): boolean {
    return item.sender.id === this.currentUser?.id
  }

  @Builder
  MessageItem(item: Message) {
    Row() {
      if (!this.isSelfMessage(item)) {
        if (item.sender.avatar) {
          Image(httpClient.getMediaUrl(item.sender.avatar))
            .width(36).height(36).borderRadius(18)
            .objectFit(ImageFit.Cover)
            .margin({ right: 8 })
        } else {
          Text(item.sender.nickname ? item.sender.nickname.charAt(0) : '?')
            .width(36).height(36).borderRadius(18)
            .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
            .fontSize(14).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
            .margin({ right: 8 })
        }
      }

      Column() {
        Text(item.content)
          .fontSize(14)
          .fontColor(this.isSelfMessage(item) ? '#FFFFFF' : '#1A1A2E')
          .padding(12)
          .backgroundColor(this.isSelfMessage(item) ? '#1E6FFF' : '#F4F6FA')
          .borderRadius(12)
          .border({
            radius: {
              topLeft: this.isSelfMessage(item) ? 12 : 4,
              topRight: this.isSelfMessage(item) ? 4 : 12,
              bottomLeft: 12,
              bottomRight: 12
            }
          })
        Text(this.formatTime(item.created_at))
          .fontSize(10).fontColor('#A0ABBE')
          .margin({ top: 4 })
          .alignSelf(this.isSelfMessage(item) ? ItemAlign.End : ItemAlign.Start)
      }
      .alignItems(this.isSelfMessage(item) ? HorizontalAlign.End : HorizontalAlign.Start)
      .layoutWeight(1)

      if (this.isSelfMessage(item)) {
        if (this.currentUser?.avatar) {
          Image(httpClient.getMediaUrl(this.currentUser.avatar))
            .width(36).height(36).borderRadius(18)
            .objectFit(ImageFit.Cover)
            .margin({ left: 8 })
        } else {
          Text(this.currentUser?.nickname ? this.currentUser.nickname.charAt(0) : '我')
            .width(36).height(36).borderRadius(18)
            .backgroundColor('#1E6FFF').fontColor('#FFFFFF')
            .fontSize(14).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
            .margin({ left: 8 })
        }
      }
    }
    .width('100%')
    .padding({ left: 12, right: 12, top: 8, bottom: 8 })
    .justifyContent(this.isSelfMessage(item) ? FlexAlign.End : FlexAlign.Start)
  }

  build() {
    Column() {
      // 顶部栏 - 参考 BookDetailPage 样式
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Column() {
          Text(this.nickname || '聊天')
            .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          Text('在线')
            .fontSize(12).fontColor('#27AE60')
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
        Text('···')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
      }
      .width('100%')
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading && this.messages.length === 0) {
        Column() {
          Text('加载中...')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.messages.length === 0) {
        Column() {
          Text('暂无消息')
            .fontSize(14).fontColor('#A0ABBE')
          Text('开始聊天吧')
            .fontSize(12).fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.messages, (item: Message) => {
              this.MessageItem(item)
            })
          }
          .width('100%')
          .padding({ top: 12, bottom: 12 })
          .alignItems(HorizontalAlign.Start)
        }
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
        .layoutWeight(1)
      }

      // 底部输入栏
      Row() {
        Text('😊')
          .fontSize(24)
          .padding(8)
        TextInput({ placeholder: '输入消息...', text: this.inputText })
          .layoutWeight(1).height(44).fontSize(14)
          .placeholderColor('#A0ABBE')
          .backgroundColor('#F4F6FA').borderRadius(22)
          .padding({ left: 16, right: 16 })
          .onChange((v: string) => { this.inputText = v })
          .onSubmit(() => this.sendMessage())
        Text(this.inputText ? '发送' : '+')
          .fontSize(15)
          .fontColor(this.inputText ? '#1E6FFF' : '#A0ABBE')
          .padding(12)
          .onClick(() => this.sendMessage())
      }
      .width('100%')
      .padding({ left: 8, right: 8, top: 8, bottom: 24 })
      .backgroundColor('#FFFFFF')
      .border({ width: { top: 1 }, color: '#F0F3F8' })
    }
    .width('100%').height('100%')
  }
}
