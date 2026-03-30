import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../../api/index'

@Entry
@Component
struct ChangePasswordPage {
  @State oldPassword: string = ''
  @State newPassword: string = ''
  @State confirmPassword: string = ''
  @State isLoading: boolean = false

  async changePassword() {
    if (!this.oldPassword.trim()) {
      promptAction.showToast({ message: '请输入原密码', duration: 2000 })
      return
    }
    if (!this.newPassword.trim()) {
      promptAction.showToast({ message: '请输入新密码', duration: 2000 })
      return
    }
    if (this.newPassword.length < 6) {
      promptAction.showToast({ message: '新密码至少6位', duration: 2000 })
      return
    }
    if (this.newPassword !== this.confirmPassword) {
      promptAction.showToast({ message: '两次输入的密码不一致', duration: 2000 })
      return
    }

    this.isLoading = true
    
    console.log('ChangePassword - Sending request with params:')
    console.log('  old_password length:', this.oldPassword.length)
    console.log('  new_password length:', this.newPassword.length)
    
    try {
      const res = await userApi.changePassword(this.oldPassword, this.newPassword)
      console.log('ChangePassword - Response:', JSON.stringify(res))
      
      if (res.code === 200) {
        promptAction.showToast({ message: '密码修改成功', duration: 2000 })
        router.back()
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      } else {
        console.error('ChangePassword - Error response:', res)
        promptAction.showToast({ message: res.message || '修改失败', duration: 2000 })
      }
    } catch (error) {
      console.error('ChangePassword - Request error:', error)
      promptAction.showToast({ message: '网络错误', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('修改密码')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text(this.isLoading ? '保存中...' : '保存')
          .fontSize(15).fontColor(this.canSave() ? '#1E6FFF' : '#A0ABBE')
          .padding(16)
          .enabled(this.canSave() && !this.isLoading)
          .onClick(() => this.changePassword())
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Column() {
        Column() {
          this.PasswordItem('原密码', this.oldPassword, '请输入原密码', (v: string) => { this.oldPassword = v })
          this.PasswordItem('新密码', this.newPassword, '请输入新密码（至少6位）', (v: string) => { this.newPassword = v })
          this.PasswordItem('确认密码', this.confirmPassword, '请再次输入新密码', (v: string) => { this.confirmPassword = v })
        }
        .width('100%')
        .padding(16)
        .backgroundColor('#FFFFFF')
        .borderRadius(12)
        .margin({ top: 16 })
      }
      .padding(16)
      .layoutWeight(1)
      .backgroundColor('#F4F6FA')
    }
    .width('100%').height('100%')
  }

  canSave(): boolean {
    return !!this.oldPassword && !!this.newPassword && !!this.confirmPassword
  }

  @Builder
  PasswordItem(label: string, value: string, placeholder: string, onChange: (v: string) => void) {
    Column() {
      Text(label)
        .fontSize(13).fontColor('#6B7A99').alignSelf(ItemAlign.Start).margin({ bottom: 8 })
      TextInput({ placeholder: placeholder, text: value })
        .width('100%').height(48).fontSize(15)
        .fontColor('#1A1A2E')
        .placeholderColor('#A0ABBE')
        .backgroundColor('#F4F6FA').borderRadius(10)
        .type(InputType.Password)
        .onChange(onChange)
    }
    .margin({ bottom: 16 })
  }
}
