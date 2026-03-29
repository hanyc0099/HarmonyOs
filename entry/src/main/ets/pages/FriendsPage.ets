import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, ReadingFriend, UserSearchResult } from '../api/index'
import { httpClient } from '../api/HttpClient'

@Entry
@Component
struct FriendsPage {
  @State friends: ReadingFriend[] = []
  @State followings: UserSearchResult[] = []
  @State isLoading: boolean = false
  @State activeTab: string = 'reading' // 'reading' | 'following'

  aboutToAppear() {
    this.loadFriends()
    this.loadFollowings()
  }

  onPageShow() {
    // 页面显示时刷新数据
    this.loadFriends()
    this.loadFollowings()
  }

  async loadFriends() {
    this.isLoading = true
    try {
      const res = await userApi.getReadingFriends()
      if (res.code === 200 && res.data) {
        this.friends = res.data
      } else {
        this.friends = []
      }
    } catch (error) {
      console.error('Load friends error:', error)
      this.friends = []
    } finally {
      this.isLoading = false
    }
  }

  async loadFollowings() {
    try {
      const res = await userApi.getFollows()
      if (res.code === 200 && res.data) {
        const mappedFollowings: UserSearchResult[] = []
        for (let i = 0; i < res.data.length; i++) {
          const f = res.data[i]
          mappedFollowings.push({
            id: f.id,
            nickname: f.nickname,
            avatar: f.avatar,
            is_following: true
          })
        }
        this.followings = mappedFollowings
      }
    } catch (error) {
      console.error('Load followings error:', error)
    }
  }

  async toggleFollow(user: UserSearchResult, index: number) {
    try {
      const res = await userApi.toggleFollow(user.id)
      if (res.code === 200) {
        // 更新本地状态
        const newFollowings: UserSearchResult[] = []
        for (let i = 0; i < this.followings.length; i++) {
          if (i === index) {
            newFollowings.push({
              id: user.id,
              nickname: user.nickname,
              avatar: user.avatar,
              is_following: !user.is_following
            })
          } else {
            newFollowings.push(this.followings[i])
          }
        }
        this.followings = newFollowings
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
  FriendCard(friend: ReadingFriend) {
    Row() {
      Stack() {
        if (friend.avatar) {
          Image(httpClient.getMediaUrl(friend.avatar))
            .width(50).height(50).borderRadius(25)
            .objectFit(ImageFit.Cover)
        } else {
          Text(this.getAvatarText(friend.name))
            .width(50).height(50).borderRadius(25)
            .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
            .fontSize(20).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
        }
      }
      .margin({ right: 14 })

      Column() {
        Text(friend.name)
          .fontSize(16).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
        Text('在读《' + friend.book + '》')
          .fontSize(13).fontColor('#1E6FFF').margin({ top: 4 })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Text('私聊')
        .fontSize(13).fontColor('#1E6FFF')
        .border({ width: 1, color: '#1E6FFF' })
        .padding({ left: 14, right: 14, top: 6, bottom: 6 })
        .borderRadius(20)
        .onClick(() => {
          // 跳转到聊天页面
          router.pushUrl({ url: 'pages/message/ChatPage', params: { userId: friend.id, nickname: friend.name } })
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

  @Builder
  FollowingCard(user: UserSearchResult, index: number) {
    Row() {
      Row() {
        Stack() {
          if (user.avatar) {
            Image(httpClient.getMediaUrl(user.avatar))
              .width(50).height(50).borderRadius(25)
              .objectFit(ImageFit.Cover)
          } else {
            Text(this.getAvatarText(user.nickname))
              .width(50).height(50).borderRadius(25)
              .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
              .fontSize(20).fontWeight(FontWeight.Bold)
              .textAlign(TextAlign.Center)
          }
        }
        .margin({ right: 14 })

        Text(user.nickname)
          .fontSize(16).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          .layoutWeight(1)
      }
      .layoutWeight(1)
      .onClick(() => {
        // 跳转到聊天页面
        router.pushUrl({ url: 'pages/message/ChatPage', params: { userId: user.id, nickname: user.nickname } })
      })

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
        Text('书友列表')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('')
          .width(50)
      }
      .width('100%')
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      // 标签切换
      Row() {
        Column() {
          Text('书友在读')
            .fontSize(15)
            .fontWeight(this.activeTab === 'reading' ? FontWeight.Medium : FontWeight.Regular)
            .fontColor(this.activeTab === 'reading' ? '#1E6FFF' : '#6B7A99')
          if (this.activeTab === 'reading') {
            Divider()
              .width(20)
              .height(2)
              .color('#1E6FFF')
              .margin({ top: 4 })
          }
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
        .onClick(() => {
          this.activeTab = 'reading'
        })

        Column() {
          Text('我的关注')
            .fontSize(15)
            .fontWeight(this.activeTab === 'following' ? FontWeight.Medium : FontWeight.Regular)
            .fontColor(this.activeTab === 'following' ? '#1E6FFF' : '#6B7A99')
          if (this.activeTab === 'following') {
            Divider()
              .width(20)
              .height(2)
              .color('#1E6FFF')
              .margin({ top: 4 })
          }
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
        .onClick(() => {
          this.activeTab = 'following'
        })
      }
      .width('100%')
      .padding({ top: 12, bottom: 12 })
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
      } else if (this.activeTab === 'reading') {
        // 书友在读列表
        if (this.friends.length === 0) {
          Column() {
            Text('暂无书友在读')
              .fontSize(16)
              .fontColor('#A0ABBE')
            Text('去发现更多书友吧')
              .fontSize(12)
              .fontColor('#A0ABBE')
              .margin({ top: 8 })
          }
          .layoutWeight(1)
          .justifyContent(FlexAlign.Center)
        } else {
          List() {
            ForEach(this.friends, (friend: ReadingFriend) => {
              ListItem() {
                this.FriendCard(friend)
              }
            })
          }
          .width('100%')
          .layoutWeight(1)
          .backgroundColor('#F4F6FA')
          .divider({ strokeWidth: 0 })
          .edgeEffect(EdgeEffect.None)
          .scrollBar(BarState.Off)
          .padding({ left: 12, right: 12, top: 12 })
        }
      } else {
        // 我的关注列表
        Column() {
          // 添加关注按钮
          Row() {
            Button('+ 添加关注')
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor('#1E6FFF')
              .height(40)
              .padding({ left: 20, right: 20 })
              .onClick(() => {
                router.pushUrl({ url: 'pages/UserSearchPage' })
              })
          }
          .width('100%')
          .padding(12)
          .backgroundColor('#FFFFFF')
          .border({ width: { bottom: 1 }, color: '#F0F3F8' })

          if (this.followings.length === 0) {
            Column() {
              Text('暂无关注')
                .fontSize(16)
                .fontColor('#A0ABBE')
              Text('点击上方按钮搜索用户关注')
                .fontSize(12)
                .fontColor('#A0ABBE')
                .margin({ top: 8 })
            }
            .layoutWeight(1)
            .justifyContent(FlexAlign.Center)
          } else {
            List() {
              ForEach(this.followings, (user: UserSearchResult, index: number) => {
                ListItem() {
                  this.FollowingCard(user, index)
                }
              })
            }
            .width('100%')
            .layoutWeight(1)
            .backgroundColor('#F4F6FA')
            .divider({ strokeWidth: 0 })
            .edgeEffect(EdgeEffect.None)
            .scrollBar(BarState.Off)
            .padding({ left: 12, right: 12, top: 12 })
          }
        }
        .layoutWeight(1)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F4F6FA')
  }
}
