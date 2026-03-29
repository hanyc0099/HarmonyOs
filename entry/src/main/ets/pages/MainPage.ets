import { router } from '@kit.ArkUI'
import { BottomNav } from '../components/BottomNav'

@Entry
@Component
struct MainPage {
  @State currentRoute: string = 'pages/home/HomePage'

  aboutToAppear() {
    // 检查登录状态，未登录跳转到登录页
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }
    // 已登录，跳转到首页
    router.replaceUrl({ url: 'pages/home/HomePage' })
  }

  build() {
    Column() {
      // 加载中状态
      Column() {
        Text('加载中...')
          .fontSize(14)
          .fontColor('#A0ABBE')
      }
      .layoutWeight(1)
      .justifyContent(FlexAlign.Center)
    }
    .width('100%').height('100%')
    .backgroundColor('#F4F6FA')
  }
}
