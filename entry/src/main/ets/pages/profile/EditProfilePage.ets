import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, User } from '../../api/index'

@Entry
@Component
struct EditProfilePage {
  @State nickname: string = ''
  @State phone: string = ''
  @State isLoading: boolean = false
  @State isSaving: boolean = false

  aboutToAppear() {
    this.loadUserInfo()
  }

  loadUserInfo() {
    const user: User | undefined = AppStorage.get('user')
    if (user) {
      this.nickname = user.nickname || ''
      this.phone = user.phone || ''
    } else {
      // 未登录，跳转到登录页
      router.replaceUrl({ url: 'pages/LoginPage' })
    }
  }

  async saveProfile() {
    if (!this.nickname.trim()) {
      promptAction.showToast({ message: '请输入昵称', duration: 2000 })
      return
    }

    this.isSaving = true
    try {
      const res = await userApi.updateProfile({ nickname: this.nickname.trim() })
      if (res.code === 200 && res.data) {
        // 更新本地存储
        AppStorage.setOrCreate('user', res.data)
        promptAction.showToast({ message: '保存成功', duration: 2000 })
        router.back()
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        promptAction.showToast({ message: res.message || '保存失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Save profile error:', error)
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isSaving = false
    }
  }

  getAvatarText(): string {
    return this.nickname ? this.nickname.charAt(0) : '?'
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('编辑资料')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text(this.isSaving ? '保存中...' : '保存')
          .fontSize(15).fontColor(this.nickname ? '#1E6FFF' : '#A0ABBE')
          .padding(16)
          .enabled(!this.isSaving && !!this.nickname)
          .onClick(() => this.saveProfile())
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          // 头像
          Column() {
            Text(this.getAvatarText())
              .width(80).height(80).borderRadius(40)
              .backgroundColor('#1E6FFF').fontColor('#FFFFFF')
              .fontSize(32).fontWeight(FontWeight.Bold)
              .textAlign(TextAlign.Center)
            Text('点击更换头像')
              .fontSize(13).fontColor('#A0ABBE')
              .margin({ top: 12 })
          }
          .margin({ top: 24, bottom: 32 })
          .onClick(() => {
            promptAction.showToast({ message: '功能开发中', duration: 2000 })
          })

          // 表单
          Column() {
            this.FormItem('昵称', this.nickname, '请输入昵称', (v: string) => { this.nickname = v })
            this.FormItem('手机号', this.phone, '', (v: string) => {}, true)
          }
          .width('100%')
          .padding(16)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
        }
        .padding(16)
      }
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .backgroundColor('#F4F6FA')
    }
    .width('100%').height('100%')
  }

  @Builder
  FormItem(label: string, value: string, placeholder: string, onChange: (v: string) => void, readonly: boolean = false) {
    Column() {
      Text(label)
        .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
      TextInput({ placeholder: placeholder, text: value })
        .width('100%').height(48).fontSize(15)
        .fontColor(readonly ? '#A0ABBE' : '#1A1A2E')
        .placeholderColor('#A0ABBE')
        .backgroundColor('#F4F6FA').borderRadius(10)
        .enabled(!readonly)
        .onChange(onChange)
    }
    .margin({ bottom: 16 })
  }
}
