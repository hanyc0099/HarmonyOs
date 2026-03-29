import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../api/index'

@Entry
@Component
struct ForgotPasswordPage {
  @State phone: string = ''
  @State verifyCode: string = ''
  @State newPassword: string = ''
  @State confirmPassword: string = ''
  @State countdown: number = 0
  @State step: number = 1 // 1: 验证手机号, 2: 设置新密码
  @State isLoading: boolean = false

  startCountdown() {
    this.countdown = 60
    const timer = setInterval(() => {
      this.countdown--
      if (this.countdown <= 0) clearInterval(timer)
    }, 1000)
  }

  async sendVerifyCode() {
    if (!this.phone.trim()) {
      promptAction.showToast({ message: '请输入手机号', duration: 2000 })
      return
    }

    try {
      const res = await userApi.sendCode(this.phone, 'reset_password')
      if (res.code === 200) {
        this.startCountdown()
        promptAction.showToast({ message: '验证码已发送', duration: 2000 })
      } else {
        promptAction.showToast({ message: res.message || '发送失败', duration: 2000 })
      }
    } catch (error) {
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    }
  }

  async verifyPhone() {
    if (!this.phone.trim()) {
      promptAction.showToast({ message: '请输入手机号', duration: 2000 })
      return
    }
    if (!this.verifyCode.trim()) {
      promptAction.showToast({ message: '请输入验证码', duration: 2000 })
      return
    }

    this.isLoading = true
    try {
      const res = await userApi.verifyCode(this.phone, this.verifyCode)
      if (res.code === 200) {
        this.step = 2
        promptAction.showToast({ message: '验证成功', duration: 2000 })
      } else {
        promptAction.showToast({ message: res.message || '验证失败', duration: 2000 })
      }
    } catch (error) {
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  async resetPassword() {
    if (!this.newPassword || this.newPassword.length < 6) {
      promptAction.showToast({ message: '密码至少6位', duration: 2000 })
      return
    }
    if (this.newPassword !== this.confirmPassword) {
      promptAction.showToast({ message: '两次密码输入不一致', duration: 2000 })
      return
    }

    this.isLoading = true
    try {
      const res = await userApi.resetPassword(this.phone, this.verifyCode, this.newPassword)
      if (res.code === 200) {
        promptAction.showToast({ message: '密码重置成功', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        promptAction.showToast({ message: res.message || '重置失败', duration: 2000 })
      }
    } catch (error) {
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  @Builder
  StepIndicator() {
    Row() {
      Column() {
        Text('1')
          .width(28).height(28).borderRadius(14)
          .backgroundColor(this.step >= 1 ? '#1E6FFF' : '#F4F6FA')
          .fontColor(this.step >= 1 ? '#FFFFFF' : '#A0ABBE')
          .fontSize(13).fontWeight(FontWeight.Bold)
          .textAlign(TextAlign.Center)
        Text('验证手机')
          .fontSize(11).fontColor(this.step >= 1 ? '#1E6FFF' : '#A0ABBE')
          .margin({ top: 6 })
      }
      .alignItems(HorizontalAlign.Center)

      Row()
        .width(40).height(2)
        .backgroundColor(this.step >= 2 ? '#1E6FFF' : '#F4F6FA')
        .margin({ left: 8, right: 8 })

      Column() {
        Text('2')
          .width(28).height(28).borderRadius(14)
          .backgroundColor(this.step >= 2 ? '#1E6FFF' : '#F4F6FA')
          .fontColor(this.step >= 2 ? '#FFFFFF' : '#A0ABBE')
          .fontSize(13).fontWeight(FontWeight.Bold)
          .textAlign(TextAlign.Center)
        Text('重置密码')
          .fontSize(11).fontColor(this.step >= 2 ? '#1E6FFF' : '#A0ABBE')
          .margin({ top: 6 })
      }
      .alignItems(HorizontalAlign.Center)
    }
    .margin({ top: 24, bottom: 32 })
  }

  @Builder
  Step1Content() {
    Column() {
      // 手机号
      Column() {
        Text('手机号')
          .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
        TextInput({ placeholder: '请输入手机号', text: this.phone })
          .width('100%').height(48).fontSize(15)
          .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
          .backgroundColor('#F4F6FA').borderRadius(10)
          .onChange((v: string) => { this.phone = v })
      }
      .margin({ bottom: 16 })

      // 验证码
      Column() {
        Text('验证码')
          .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
        Row() {
          TextInput({ placeholder: '请输入验证码', text: this.verifyCode })
            .layoutWeight(1).height(48).fontSize(15)
            .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
            .backgroundColor('#F4F6FA').borderRadius(10)
            .onChange((v: string) => { this.verifyCode = v })
          Text(this.countdown > 0 ? `${this.countdown}s` : '获取验证码')
            .fontSize(13)
            .fontColor(this.countdown > 0 ? '#A0ABBE' : '#1E6FFF')
            .margin({ left: 12 })
            .onClick(() => { if (this.countdown === 0) this.sendVerifyCode() })
        }
      }
      .margin({ bottom: 24 })

      Button(this.isLoading ? '验证中...' : '下一步')
        .width('100%').height(48).fontSize(16)
        .fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
        .backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF')
        .borderRadius(10)
        .enabled(!this.isLoading)
        .onClick(() => this.verifyPhone())
    }
    .width('100%')
    .padding(16)
  }

  @Builder
  Step2Content() {
    Column() {
      // 新密码
      Column() {
        Text('新密码')
          .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
        TextInput({ placeholder: '请设置新密码（6位以上）', text: this.newPassword })
          .width('100%').height(48).fontSize(15)
          .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
          .backgroundColor('#F4F6FA').borderRadius(10)
          .type(InputType.Password)
          .onChange((v: string) => { this.newPassword = v })
      }
      .margin({ bottom: 16 })

      // 确认密码
      Column() {
        Text('确认密码')
          .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
        TextInput({ placeholder: '请再次输入新密码', text: this.confirmPassword })
          .width('100%').height(48).fontSize(15)
          .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
          .backgroundColor('#F4F6FA').borderRadius(10)
          .type(InputType.Password)
          .onChange((v: string) => { this.confirmPassword = v })
      }
      .margin({ bottom: 24 })

      Button(this.isLoading ? '重置中...' : '重置密码')
        .width('100%').height(48).fontSize(16)
        .fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
        .backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF')
        .borderRadius(10)
        .enabled(!this.isLoading)
        .onClick(() => this.resetPassword())
    }
    .width('100%')
    .padding(16)
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('找回密码')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Blank().width(52)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      this.StepIndicator()

      if (this.step === 1) {
        this.Step1Content()
      } else {
        this.Step2Content()
      }
    }
    .width('100%').height('100%').backgroundColor('#FFFFFF')
  }
}
