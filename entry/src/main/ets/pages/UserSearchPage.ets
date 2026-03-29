import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, UserSearchResult } from '../api/index'
import { httpClient } from '../api/HttpClient'

@Entry
@Component
struct UserSearchPage {
  @State keyword: string = ''
  @State users: UserSearchResult[] = []
  @State isLoading: boolean = false
  @State hasSearched: boolean = false

  async searchUsers() {
    if (!this.keyword.trim()) {
      promptAction.showToast({ message: '请输入搜索关键词', duration: 2000 })
      return
    }

    this.isLoading = true
    this.hasSearched = true
    try {
      const res = await userApi.searchUsers(this.keyword.trim())
      if (res.code === 200 && res.data) {
        this.users = res.data
      } else {
        this.users = []
      }
    } catch (error) {
      console.error('Search users error:', error)
      this.users = []
    } finally {
      this.isLoading = false
    }
  }

  async toggleFollow(user: UserSearchResult, index: number) {
    try {
      const res = await userApi.toggleFollow(user.id)
      if (res.code === 200) {
        // 更新本地状态
        const newUsers: UserSearchResult[] = []
        for (let i = 0; i < this.users.length; i++) {
          if (i === index) {
            newUsers.push({
              id: user.id,
              nickname: user.nickname,
              avatar: user.avatar,
              is_following: !user.is_following
            })
          } else {
            newUsers.push(this.users[i])
          }
        }
        this.users = newUsers
        promptAction.showToast({
          message: user.is_following ? '已取消关注' : '关注成功',
          duration: 2000
        })
      }
    } catch (error) {
      console.error('Toggle follow error:', error)
      promptAction.showToast({ message: '操作失败', duration: 2000 })
    }
  }

  getAvatarText(name: string): string {
    return name ? name.charAt(0) : '?'
  }

  @Builder
  UserCard(user: UserSearchResult, index: number) {
    Row() {
      // 左侧用户信息区域 - 点击跳转聊天
      Row() {
        Stack() {
          if (user.avatar) {
            Image(httpClient.getMediaUrl(user.avatar))
              .width(48).height(48).borderRadius(24)
              .objectFit(ImageFit.Cover)
          } else {
            Text(this.getAvatarText(user.nickname))
              .width(48).height(48).borderRadius(24)
              .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
              .fontSize(20).fontWeight(FontWeight.Bold)
              .textAlign(TextAlign.Center)
          }
        }
        .margin({ right: 12 })

        Text(user.nickname)
          .fontSize(16).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          .layoutWeight(1)
      }
      .layoutWeight(1)
      .onClick(() => {
        // 点击用户卡片跳转到聊天
        router.pushUrl({
          url: 'pages/message/ChatPage',
          params: { userId: user.id, nickname: user.nickname }
        })
      })

      // 右侧关注按钮 - 单独点击
      Button(user.is_following ? '已关注' : '+ 关注')
        .fontSize(13)
        .fontColor(user.is_following ? '#A0ABBE' : '#FFFFFF')
        .backgroundColor(user.is_following ? '#F0F3F8' : '#1E6FFF')
        .height(32)
        .padding({ left: 16, right: 16 })
        .onClick(() => {
          this.toggleFollow(user, index)
        })
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 10 })
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
    .alignItems(VerticalAlign.Center)
  }

  build() {
    Column() {
      // 顶部导航 - 参考 BookDetailPage 样式
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('搜索用户')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('')
          .width(50)
      }
      .width('100%')
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      // 搜索框
      Row() {
        TextInput({ placeholder: '搜索昵称或手机号...', text: $$this.keyword })
          .placeholderColor('#A0ABBE')
          .fontSize(14)
          .height(44)
          .backgroundColor('#F4F6FA')
          .borderRadius(22)
          .padding({ left: 16, right: 16 })
          .layoutWeight(1)
          .onSubmit(() => {
            this.searchUsers()
          })

        Button('搜索')
          .fontSize(14)
          .fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .height(44)
          .margin({ left: 12 })
          .onClick(() => {
            this.searchUsers()
          })
      }
      .width('100%')
      .padding(16)
      .backgroundColor('#FFFFFF')

      // 搜索结果
      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(40)
            .height(40)
            .color('#1E6FFF')
          Text('搜索中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
            .margin({ top: 12 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.hasSearched && this.users.length === 0) {
        Column() {
          Text('未找到用户')
            .fontSize(16)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (!this.hasSearched) {
        Column() {
          Text('输入关键词搜索用户')
            .fontSize(16)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.users, (user: UserSearchResult, index: number) => {
              this.UserCard(user, index)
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
