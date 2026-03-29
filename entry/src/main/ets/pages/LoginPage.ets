import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../api/index'

@Entry
@Component
struct LoginPage {
  @State phone: string = ''
  @State password: string = ''
  @State isLoading: boolean = false

  aboutToAppear() {
    // 检查是否已登录
    const token: string | undefined = AppStorage.get('token')
    if (token && token.length > 0) {
      // 已登录，跳转到首页
      router.replaceUrl({ url: 'pages/home/HomePage' })
    }
  }

  async handleLogin() {
    if (!this.phone) {
      promptAction.showToast({ message: '请输入手机号', duration: 2000 })
      return
    }

    if (!this.password) {
      promptAction.showToast({ message: '请输入密码', duration: 2000 })
      return
    }

    this.isLoading = true

    try {
      const res = await userApi.login(this.phone, this.password)

      if (res.code === 200 && res.data) {
        AppStorage.setOrCreate('user', res.data.user)
        promptAction.showToast({ message: '登录成功', duration: 2000 })
        router.replaceUrl({ url: 'pages/MainPage' })
      } else {
        promptAction.showToast({ message: res.message || '登录失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Login error:', error)
      promptAction.showToast({ message: '网络错误，请稍后重试', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  build() {
    Column() {
      Column() {
        Text('文阅')
          .fontSize(36)
          .fontWeight(FontWeight.Bold)
          .fontColor('#FFFFFF')
          .letterSpacing(4)
        Text('发现好书，遇见书友')
          .fontSize(14)
          .fontColor('rgba(255,255,255,0.75)')
          .margin({ top: 8 })
      }
      .width('100%')
      .padding({ top: 72, bottom: 48 })
      .backgroundColor('#1E6FFF')
      .alignItems(HorizontalAlign.Center)

      Column() {
        Text('账号登录')
          .fontSize(18)
          .fontColor('#1A1A2E')
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 24 })

        Column() {
          Text('手机号')
            .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
          TextInput({ placeholder: '请输入手机号', text: this.phone })
            .width('100%').height(48).fontSize(15)
            .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
            .backgroundColor('#F4F6FA').borderRadius(10)
            .onChange((v: string) => { this.phone = v })
        }
        .margin({ bottom: 14 })

        Column() {
          Text('密码')
            .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
          TextInput({ placeholder: '请输入密码', text: this.password })
            .width('100%').height(48).fontSize(15)
            .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
            .backgroundColor('#F4F6FA').borderRadius(10)
            .type(InputType.Password)
            .onChange((v: string) => { this.password = v })
        }
        .margin({ bottom: 8 })

        Text('忘记密码？')
          .fontSize(13).fontColor('#1E6FFF')
          .alignSelf(ItemAlign.End)
          .margin({ bottom: 24 })
          .onClick(() => { router.pushUrl({ url: 'pages/ForgotPasswordPage' }) })

        Button(this.isLoading ? '登录中...' : '登 录')
          .width('100%').height(48).fontSize(16)
          .fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
          .backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF')
          .borderRadius(10)
          .enabled(!this.isLoading)
          .onClick(() => this.handleLogin())

        Row() {
          Text('还没有账号？')
            .fontSize(13).fontColor('#A0ABBE')
          Text('立即注册')
            .fontSize(13).fontColor('#1E6FFF')
            .onClick(() => { router.pushUrl({ url: 'pages/RegisterPage' }) })
        }
        .margin({ top: 20 })
        .justifyContent(FlexAlign.Center)
      }
      .width('100%')
      .padding(24)
      .margin({ top: -20 })
      .backgroundColor('#FFFFFF')
      .borderRadius({ topLeft: 20, topRight: 20 })
      .layoutWeight(1)
    }
    .width('100%').height('100%')
    .backgroundColor('#F4F6FA')
  }
}
