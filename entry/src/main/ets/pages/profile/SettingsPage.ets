import { router } from '@kit.ArkUI'
import { userApi, User } from '../../api/index'

@Entry
@Component
struct SettingsPage {
  @State phone: string = '138****8888'
  @State showLogoutDialog: boolean = false

  aboutToAppear() {
    this.loadUserInfo()
  }

  async loadUserInfo() {
    try {
      const res = await userApi.getProfile()
      if (res.code === 200 && res.data) {
        const user: User = res.data
        this.phone = user.phone.substring(0, 3) + '****' + user.phone.substring(7)
      }
    } catch (error) {
      console.error('Load user info error:', error)
    }
  }

  build() {
    Stack() {
      Column() {
        // 顶部栏
        Row() {
          Text('←')
            .fontSize(20).fontColor('#1A1A2E').padding(16)
            .onClick(() => { router.back() })
          Text('账号设置')
            .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          Blank()
        }
        .width('100%').backgroundColor('#FFFFFF')
        .border({ width: { bottom: 1 }, color: '#F0F3F8' })

        Scroll() {
          Column() {
            // 设置项
            Column() {
              this.SettingRow('手机号', this.phone, 'pages/profile/ChangePhonePage')
              this.SettingRow('修改密码', '******', 'pages/profile/ChangePasswordPage')
            }
            .backgroundColor('#FFFFFF').borderRadius(12)
            .margin({ left: 12, right: 12, top: 16, bottom: 12 })
            .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })

            // 退出登录
            Text('退出登录')
              .width('100%').height(50).textAlign(TextAlign.Center)
              .fontSize(15).fontColor('#E74C3C')
              .backgroundColor('#FFFFFF').borderRadius(12)
              .margin({ left: 12, right: 12 })
              .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
              .onClick(() => { this.showLogoutDialog = true })
          }
          .width('100%')
          .padding({ bottom: 24 })
          .alignItems(HorizontalAlign.Start)
        }
        .scrollBar(BarState.Off).backgroundColor('#F4F6FA')
      }
      .width('100%').height('100%')

      // 退出确认弹窗
      if (this.showLogoutDialog) {
        Column() {
          Column()
            .width('100%').height('100%')
            .backgroundColor('rgba(0,0,0,0.4)')
            .onClick(() => { this.showLogoutDialog = false })

          Column() {
            Text('退出登录')
              .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E').margin({ bottom: 10 })
            Text('确定要退出当前账号吗？')
              .fontSize(14).fontColor('#6B7A99').margin({ bottom: 24 })
            Row() {
              Text('取消')
                .layoutWeight(1).height(44).textAlign(TextAlign.Center)
                .fontSize(15).fontColor('#6B7A99')
                .backgroundColor('#F4F6FA').borderRadius(8)
                .onClick(() => { this.showLogoutDialog = false })
              Text('退出')
                .layoutWeight(1).height(44).textAlign(TextAlign.Center)
                .fontSize(15).fontColor('#FFFFFF')
                .backgroundColor('#E74C3C').borderRadius(8)
                .margin({ left: 12 })
                .onClick(() => {
                  this.showLogoutDialog = false
                  router.replaceUrl({ url: 'pages/LoginPage' })
                })
            }
            .width('100%')
          }
          .width('80%')
          .padding(24)
          .backgroundColor('#FFFFFF')
          .borderRadius(16)
          .position({ x: '10%', y: '35%' })
        }
        .width('100%').height('100%')
        .position({ x: 0, y: 0 }).zIndex(99)
      }
    }
    .width('100%').height('100%')
  }

  @Builder
  SettingRow(label: string, value: string, route: string) {
    Row() {
      Text(label)
        .fontSize(15).fontColor('#1A1A2E').layoutWeight(1)
      Text(value)
        .fontSize(14).fontColor('#A0ABBE').margin({ right: 8 })
      Text('›')
        .fontSize(18).fontColor('#C0C8D8')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
    .alignItems(VerticalAlign.Center)
    .onClick(() => { router.pushUrl({ url: route }) })
  }
}
