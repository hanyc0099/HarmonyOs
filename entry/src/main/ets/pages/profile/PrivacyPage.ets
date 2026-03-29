import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'

@Entry
@Component
struct PrivacyPage {
  @State isPrivate: boolean = false
  @State allowComment: boolean = true
  @State allowFollow: boolean = true

  aboutToAppear() {
    // 加载用户隐私设置
    this.loadPrivacySettings()
  }

  async loadPrivacySettings() {
    try {
      // TODO: 调用获取隐私设置API
      // 从本地存储读取
      const isPrivate: boolean | undefined = AppStorage.get('isPrivate')
      if (isPrivate !== undefined) {
        this.isPrivate = isPrivate
      }
    } catch (error) {
      console.error('Load privacy settings error:', error)
    }
  }

  async savePrivacySettings() {
    try {
      // TODO: 调用保存隐私设置API
      AppStorage.setOrCreate('isPrivate', this.isPrivate)
      promptAction.showToast({ message: '设置已保存', duration: 2000 })
    } catch (error) {
      console.error('Save privacy settings error:', error)
      promptAction.showToast({ message: '保存失败', duration: 2000 })
    }
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('隐私设置')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Blank().width(52)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          // 隐私设置项
          Column() {
            this.SettingItem('私密账号', '开启后，只有你批准的用户才能关注你', this.isPrivate, (v: boolean) => {
              this.isPrivate = v
              this.savePrivacySettings()
            })
            this.SettingItem('允许评论', '开启后，其他用户可以对您的内容评论', this.allowComment, (v: boolean) => {
              this.allowComment = v
              this.savePrivacySettings()
            })
            this.SettingItem('允许关注', '开启后，其他用户可以关注您', this.allowFollow, (v: boolean) => {
              this.allowFollow = v
              this.savePrivacySettings()
            })
          }
          .width('100%')
          .padding(16)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ top: 16 })

          // 隐私说明
          Column() {
            Text('隐私说明')
              .fontSize(14).fontColor('#6B7A99')
              .margin({ bottom: 8 })
            Text('我们重视您的隐私安全，您的个人信息将严格保密，不会泄露给第三方。')
              .fontSize(13).fontColor('#A0ABBE')
              .lineHeight(20)
          }
          .width('100%')
          .padding(16)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ top: 12 })
          .alignItems(HorizontalAlign.Start)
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
  SettingItem(label: string, desc: string, value: boolean, onChange: (v: boolean) => void) {
    Row() {
      Column() {
        Text(label)
          .fontSize(15).fontColor('#1A1A2E')
        Text(desc)
          .fontSize(12).fontColor('#A0ABBE')
          .margin({ top: 4 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)

      Toggle({ type: ToggleType.Switch, isOn: value })
        .selectedColor('#1E6FFF')
        .onChange(onChange)
    }
    .width('100%')
    .padding({ top: 16, bottom: 16 })
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }
}
