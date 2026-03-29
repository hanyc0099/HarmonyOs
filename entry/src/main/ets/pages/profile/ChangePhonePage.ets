import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../../api/index'

@Entry
@Component
struct ChangePhonePage {
  @State currentPhone: string = ''
  @State newPhone: string = ''
  @State verifyCode: string = ''
  @State countdown: number = 0
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadCurrentPhone()
  }

  async loadCurrentPhone() {
    try {
      const res = await userApi.getProfile()
      if (res.code === 200 && res.data) {
        this.currentPhone = res.data.phone.substring(0, 3) + '****' + res.data.phone.substring(7)
      }
    } catch (error) {
      console.error('Load profile error:', error)
    }
  }

  startCountdown() {
    this.countdown = 60
    const timer = setInterval(() => {
      this.countdown--
      if (this.countdown <= 0) clearInterval(timer)
    }, 1000)
  }

  async sendVerifyCode() {
    if (!this.newPhone.trim()) {
      promptAction.showToast({ message: '请输入新手机号', duration: 2000 })
      return
    }

    try {
      const res = await userApi.sendCode(this.newPhone, 'change_phone')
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

  async changePhone() {
    if (!this.newPhone.trim()) {
      promptAction.showToast({ message: '请输入新手机号', duration: 2000 })
      return
    }
    if (!this.verifyCode.trim()) {
      promptAction.showToast({ message: '请输入验证码', duration: 2000 })
      return
    }

    this.isLoading = true
    try {
      // TODO: 调用更换手机号API
      // const res = await userApi.changePhone(this.newPhone, this.verifyCode)
      // if (res.code === 200) {
      promptAction.showToast({ message: '手机号更换成功', duration: 2000 })
      router.back()
      // } else {
      //   promptAction.showToast({ message: res.message || '更换失败', duration: 2000 })
      // }
    } catch (error) {
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('更换手机号')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Blank().width(52)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          // 当前手机号
          Column() {
            Text('当前手机号')
              .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
            Text(this.currentPhone || '加载中...')
              .width('100%').height(48).fontSize(15)
              .fontColor('#A0ABBE')
              .backgroundColor('#F4F6FA').borderRadius(10)
              .padding({ left: 16 })
              .textAlign(TextAlign.Start)
              .align(Alignment.Center)
          }
          .margin({ bottom: 16 })

          // 新手机号
          Column() {
            Text('新手机号')
              .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
            TextInput({ placeholder: '请输入新手机号', text: this.newPhone })
              .width('100%').height(48).fontSize(15)
              .fontColor('#1A1A2E').placeholderColor('#A0ABBE')
              .backgroundColor('#F4F6FA').borderRadius(10)
              .onChange((v: string) => { this.newPhone = v })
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

          Button(this.isLoading ? '更换中...' : '确认更换')
            .width('100%').height(48).fontSize(16)
            .fontWeight(FontWeight.Medium).fontColor('#FFFFFF')
            .backgroundColor(this.isLoading ? '#7AAEFF' : '#1E6FFF')
            .borderRadius(10)
            .enabled(!this.isLoading)
            .onClick(() => this.changePhone())
        }
        .padding(16)
      }
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .backgroundColor('#F4F6FA')
    }
    .width('100%').height('100%')
  }
}
