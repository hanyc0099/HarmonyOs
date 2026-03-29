// 底部导航栏组件
export interface TabItem {
  icon: string
  activeIcon: string
  label: string
  route: string
}

@Component
export struct BottomNav {
  @Prop currentRoute: string = 'pages/home/HomePage'
  onTabChange: (route: string) => void = () => {}

  private tabs: TabItem[] = [
    { icon: '🏠', activeIcon: '🏠', label: '首页',   route: 'pages/home/HomePage' },
    { icon: '🔥', activeIcon: '🔥', label: '书荒',   route: 'pages/square/SquarePage' },
    { icon: '📚', activeIcon: '📚', label: '书架',   route: 'pages/shelf/ShelfPage' },
    { icon: '💬', activeIcon: '💬', label: '消息',   route: 'pages/message/MessagePage' },
    { icon: '👤', activeIcon: '👤', label: '我的',   route: 'pages/profile/ProfilePage' },
  ]

  build() {
    Row() {
      ForEach(this.tabs, (tab: TabItem) => {
        Column() {
          Text(this.currentRoute === tab.route ? tab.activeIcon : tab.icon)
            .fontSize(22)
            .margin({ bottom: 2 })
          Text(tab.label)
            .fontSize(11)
            .fontColor(this.currentRoute === tab.route ? '#1E6FFF' : '#A0ABBE')
            .fontWeight(this.currentRoute === tab.route ? FontWeight.Medium : FontWeight.Normal)
        }
        .layoutWeight(1)
        .height(56)
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
        .onClick(() => { this.onTabChange(tab.route) })
      })
    }
    .width('100%')
    .height(56)
    .backgroundColor('#FFFFFF')
    .border({ width: { top: 1 }, color: '#F0F3F8' })
  }
}
