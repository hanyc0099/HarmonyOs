import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { BottomNav } from '../../components/BottomNav'
import { userApi, bookApi, User, UserStats } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

interface StatItem {
  label: string
  value: string
}

interface MenuGroup {
  items: MenuItem[]
}

interface MenuItem {
  label: string
  value: string
  route: string
}

@Entry
@Component
struct ProfilePage {
  @State currentRoute: string = 'pages/profile/ProfilePage'
  @State user: User | null = null
  @State stats: UserStats | null = null
  @State shelfCount: number = 0
  @State isLoading: boolean = false

  private menuGroups: MenuGroup[] = [
    {
      items: [
        { label: '阅读周报', value: '', route: 'pages/profile/WeeklyReportPage' },
        { label: '我的书架', value: '', route: 'pages/shelf/ShelfPage' },
        { label: '申请成为作家', value: '', route: 'pages/profile/AuthorApplyPage' },
        { label: '举报记录', value: '', route: 'pages/profile/ReportPage' },
      ]
    },
    {
      items: [
        { label: '隐私设置', value: '', route: 'pages/profile/PrivacyPage' },
        { label: '账号设置', value: '', route: 'pages/profile/SettingsPage' },
      ]
    }
  ]

  aboutToAppear() {
    // 检查登录状态
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      promptAction.showToast({ message: '请先登录', duration: 2000 })
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }
    this.loadData()
  }

  async loadData() {
    this.isLoading = true
    try {
      // 获取用户信息
      const userRes = await userApi.getProfile()
      if (userRes.code === 200 && userRes.data) {
        this.user = userRes.data
        AppStorage.setOrCreate('user', userRes.data)
      } else if (userRes.code === 401) {
        promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
        return
      } else {
        // 从本地存储获取
        const storedUser: User | undefined = AppStorage.get('user')
        if (storedUser) {
          this.user = storedUser
        }
      }

      // 获取用户统计
      const statsRes = await userApi.getStats()
      if (statsRes.code === 200 && statsRes.data) {
        this.stats = statsRes.data
      } else if (statsRes.code === 401) {
        promptAction.showToast({ message: '登录已过期，请重新登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
        return
      }

      // 获取书架数量
      const shelfRes = await bookApi.getShelf('all')
      if (shelfRes.code === 200 && shelfRes.data) {
        this.shelfCount = shelfRes.data.length
      }
    } catch (error) {
      console.error('Load profile error:', error)
      const storedUser: User | undefined = AppStorage.get('user')
      if (storedUser) {
        this.user = storedUser
      }
    } finally {
      this.isLoading = false
    }
  }

  getDisplayStats(): StatItem[] {
    if (this.stats) {
      return [
        { label: '在读', value: this.stats.reading.toString() },
        { label: '已读', value: this.stats.finished.toString() },
        { label: '书友', value: this.stats.friends.toString() },
        { label: '笔记', value: this.stats.notes.toString() },
      ]
    }
    return [
      { label: '在读', value: '0' },
      { label: '已读', value: '0' },
      { label: '书友', value: '0' },
      { label: '笔记', value: '0' },
    ]
  }

  getNickname(): string {
    return this.user?.nickname || '书友'
  }

  getPhone(): string {
    if (this.user?.phone) {
      return this.user.phone.substring(0, 3) + '****' + this.user.phone.substring(7)
    }
    return ''
  }

  getAvatarText(): string {
    const nickname = this.getNickname()
    return nickname ? nickname.charAt(0) : '我'
  }

  handleLogout() {
    userApi.logout()
    AppStorage.delete('user')
    router.replaceUrl({ url: 'pages/LoginPage' })
  }

  @Builder
  MenuGroupCard(group: MenuGroup) {
    Column() {
      ForEach(group.items, (item: MenuItem, index: number) => {
        Row() {
          Text(item.label)
            .fontSize(15).fontColor('#1A1A2E').layoutWeight(1)
          if (item.label === '我的书架' && this.shelfCount > 0) {
            Text(this.shelfCount + '本')
              .fontSize(13).fontColor('#A0ABBE').margin({ right: 8 })
          } else if (item.value) {
            Text(item.value)
              .fontSize(13).fontColor('#A0ABBE').margin({ right: 8 })
          }
          Text('›')
            .fontSize(18).fontColor('#C0C8D8')
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16, bottom: 16 })
        .border({
          width: { bottom: index < group.items.length - 1 ? 1 : 0 },
          color: '#F0F3F8'
        })
        .alignItems(VerticalAlign.Center)
        .onClick(() => { router.pushUrl({ url: item.route }) })
      })
    }
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 12 })
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
  }

  build() {
    Column() {
      Scroll() {
        Column() {
          Column() {
            Stack() {
              if (this.user?.avatar) {
                Image(httpClient.getMediaUrl(this.user.avatar))
                  .width(72).height(72).borderRadius(36)
                  .objectFit(ImageFit.Cover)
              } else {
                Text(this.getAvatarText())
                  .width(72).height(72).borderRadius(36)
                  .backgroundColor('#1E6FFF').fontColor('#FFFFFF')
                  .fontSize(28).fontWeight(FontWeight.Bold)
                  .textAlign(TextAlign.Center)
              }
              Text('✏️')
                .fontSize(14)
                .backgroundColor('#FFFFFF')
                .width(24).height(24).borderRadius(12)
                .textAlign(TextAlign.Center)
                .position({ x: 50, y: 50 })
            }
            .margin({ bottom: 12 })
            .onClick(() => {
              router.pushUrl({ url: 'pages/profile/ChangeAvatarPage' })
            })

            Text(this.getNickname())
              .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .onClick(() => {
                router.pushUrl({ url: 'pages/profile/EditProfilePage' })
              })
            Text(this.getPhone())
              .fontSize(13).fontColor('#A0ABBE').margin({ top: 4 })

            Row() {
              ForEach(this.getDisplayStats(), (item: StatItem, index: number) => {
                Column() {
                  Text(item.value)
                    .fontSize(20).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
                  Text(item.label)
                    .fontSize(12).fontColor('#A0ABBE').margin({ top: 4 })
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)
                .border({
                  width: { right: index < this.getDisplayStats().length - 1 ? 1 : 0 },
                  color: '#F0F3F8'
                })
                .onClick(() => {
                  if (item.label === '在读') {
                    router.pushUrl({ url: 'pages/shelf/ShelfPage', params: { tab: 'reading' } })
                  } else if (item.label === '已读') {
                    router.pushUrl({ url: 'pages/shelf/ShelfPage', params: { tab: 'finished' } })
                  } else if (item.label === '书友') {
                    router.pushUrl({ url: 'pages/FriendsPage' })
                  } else if (item.label === '笔记') {
                    router.pushUrl({ url: 'pages/square/SquarePage' })
                  }
                })
              })
            }
            .width('100%')
            .margin({ top: 20 })
            .padding({ top: 16, bottom: 4 })
            .border({ width: { top: 1 }, color: '#F0F3F8' })
          }
          .width('100%')
          .padding({ top: 48, bottom: 20, left: 16, right: 16 })
          .backgroundColor('#FFFFFF')
          .alignItems(HorizontalAlign.Center)
          .margin({ bottom: 12 })

          Column() {
            ForEach(this.menuGroups, (group: MenuGroup) => {
              this.MenuGroupCard(group)
            })

            // 退出登录按钮
            Button('退出登录')
              .width('100%')
              .height(48)
              .fontSize(16)
              .fontColor('#E74C3C')
              .backgroundColor('#FFFFFF')
              .borderRadius(12)
              .margin({ top: 12 })
              .onClick(() => this.handleLogout())
          }
          .width('100%')
          .padding({ left: 12, right: 12 })
          .alignItems(HorizontalAlign.Start)
        }
        .width('100%')
        .alignItems(HorizontalAlign.Start)
      }
      .scrollBar(BarState.Off)
      .backgroundColor('#F4F6FA')
      .layoutWeight(1)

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
