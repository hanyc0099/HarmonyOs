import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { BottomNav } from '../../components/BottomNav'
import { userApi, Conversation } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct MessagePage {
  @State currentRoute: string = 'pages/message/MessagePage'
  @State conversations: Conversation[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadConversations()
  }

  async loadConversations() {
    // 检查登录状态
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }

    this.isLoading = true
    try {
      const res = await userApi.getConversations()
      if (res.code === 200 && res.data) {
        this.conversations = res.data
      } else if (res.code === 401) {
        promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
        return
      } else {
        this.conversations = []
      }
    } catch (error) {
      console.error('Load conversations error:', error)
      this.conversations = []
    } finally {
      this.isLoading = false
    }
  }

  getAvatarText(nickname: string): string {
    return nickname ? nickname.charAt(0) : '?'
  }

  @Builder
  ConversationRow(item: Conversation) {
    Row() {
      Stack() {
        if (item.avatar) {
          Image(httpClient.getMediaUrl(item.avatar))
            .width(46).height(46).borderRadius(23)
            .objectFit(ImageFit.Cover)
        } else {
          Text(this.getAvatarText(item.nickname))
            .width(46).height(46).borderRadius(23)
            .backgroundColor(item.isCheckin ? '#E8F0FF' : '#F0F3F8')
            .fontColor(item.isCheckin ? '#1E6FFF' : '#6B7A99')
            .fontSize(17).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
        }
        if (item.unread > 0) {
          Text(item.unread.toString())
            .width(18).height(18).borderRadius(9)
            .backgroundColor('#E74C3C').fontColor('#FFFFFF')
            .fontSize(10).textAlign(TextAlign.Center)
            .position({ x: 28, y: 0 })
        }
      }
      .margin({ right: 12 })

      Column() {
        Row() {
          Text(item.nickname)
            .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
            .layoutWeight(1)
          Text(item.time)
            .fontSize(11).fontColor('#A0ABBE')
        }
        .width('100%')
        Row() {
          if (item.isCheckin) {
            Text('📖 ')
              .fontSize(12)
          }
          Text(item.lastMsg)
            .fontSize(13).fontColor('#A0ABBE')
            .maxLines(1).textOverflow({ overflow: TextOverflow.Ellipsis })
            .layoutWeight(1)
        }
        .width('100%').margin({ top: 4 })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding({ top: 14, bottom: 14, left: 16, right: 16 })
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
    .backgroundColor('#FFFFFF')
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      router.pushUrl({ url: 'pages/message/ChatPage', params: { userId: item.id, nickname: item.nickname } })
    })
  }

  build() {
    Column() {
      Row() {
        Text('消息')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
        Row() {
          Text('🔍')
            .fontSize(20)
            .margin({ right: 16 })
            .onClick(() => {
              router.pushUrl({ url: 'pages/UserSearchPage' })
            })
          Text('🔔')
            .fontSize(20)
            .onClick(() => {
              router.pushUrl({ url: 'pages/message/NotificationPage' })
            })
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 12, bottom: 12 })
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.conversations.length === 0) {
        Column() {
          Text('暂无消息')
            .fontSize(14)
            .fontColor('#A0ABBE')
          Text('与书友互动，分享阅读心得')
            .fontSize(12)
            .fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.conversations, (item: Conversation) => {
            ListItem() {
              this.ConversationRow(item)
            }
          })
        }
        .width('100%')
        .layoutWeight(1)
        .backgroundColor('#F4F6FA')
        .divider({ strokeWidth: 0 })
        .edgeEffect(EdgeEffect.None)
        .scrollBar(BarState.Off)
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
