import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../api/index'

@Entry
@Component
struct RegisterPage {
  @State phone: string = ''
  @State password: string = ''
  @State confirmPwd: string = ''
  @State nickname: string = ''
  @State isLoading: boolean = false

  async handleRegister() {
    // 表单验证
    if (!this.nickname) {
      promptAction.showToast({ message: '请输入昵称', duration: 2000 })
      return
    }

    if (!this.phone) {
      promptAction.showToast({ message: '请输入手机号', duration: 2000 })
      return
    }

    if (!this.password || this.password.length < 6) {
      promptAction.showToast({ message: '密码至少6位', duration: 2000 })
      return
    }

    if (this.password !== this.confirmPwd) {
      promptAction.showToast({ message: '两次密码输入不一致', duration: 2000 })
      return
    }

    this.isLoading = true

    try {
      const res = await userApi.register(this.phone, this.password, this.nickname)

      if (res.code === 200 && res.data) {
        // 保存用户信息
        AppStorage.setOrCreate('user', res.data.user)
        promptAction.showToast({ message: '注册成功', duration: 2000 })
        router.replaceUrl({ url: 'pages/MainPage' })
      } else {
        promptAction.showToast({ message: res.message || '注册失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Register error:', error)
      promptAction.showToast({ message: '网络错误，请稍后重试', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E')
          .padding(16)
          .onClick(() => { router.back() })
        Text('注册账号')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
        Blank()
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          this.InputItem('昵称', '请输入昵称', this.nickname, false, (v: string) => { this.nickname = v })
          this.InputItem('手机号', '请输入手机号', this.phone, false, (v: string) => { this.phone = v })
          this.InputItem('密码', '请设置密码（6位以上）', this.password, true, (v: string) => { this.password = v })
          this.InputItem('确认密码', '请再次输入密码', this.confirmPwd, true, (v: string) => { this.confirmPwd = v })

          Button(this.isLoading ? '注册中...' : '注 册')
            .width('100%').height(48).fontSize(16)
            .fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
            .backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF')
            .borderRadius(10)
            .margin({ top: 12 })
            .enabled(!this.isLoading)
            .onClick(() => this.handleRegister())
        }
        .padding(24)
      }
      .layoutWeight(1).scrollBar(BarState.Off)
    }
    .width('100%').height('100%').backgroundColor('#FFFFFF')
  }

  @Builder
  InputItem(label: string, placeholder: string, value: string, isPwd: boolean, onChange: (v: string) => void) {
    Column() {
      Text(label)
        .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
      TextInput({ placeholder: placeholder, text: value })
        .width('100%').height(48).fontSize(15)
        .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
        .backgroundColor('#F4F6FA').borderRadius(10)
        .type(isPwd ? InputType.Password : InputType.Normal)
        .onChange(onChange)
    }
    .margin({ bottom: 14 })
  }
}
