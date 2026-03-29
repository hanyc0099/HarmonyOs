import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi } from '../../api/index'
import { httpClient } from '../../api/HttpClient'
import { picker } from '@kit.CoreFileKit'

interface UserInfo {
  avatar: string
}

@Entry
@Component
struct ChangeAvatarPage {
  @State avatarUrl: string = ''
  @State isUploading: boolean = false

  aboutToAppear() {
    this.loadCurrentAvatar()
  }

  loadCurrentAvatar() {
    const user = AppStorage.get('user') as UserInfo | undefined
    if (user && user.avatar) {
      this.avatarUrl = user.avatar
    }
  }

  getDisplayAvatarUrl(): string {
    return httpClient.getMediaUrl(this.avatarUrl)
  }

  async selectImage() {
    try {
      const photoPicker = new picker.PhotoViewPicker()
      const result: picker.PhotoSelectResult = await photoPicker.select({
        MIMEType: picker.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      })

      if (result && result.photoUris && result.photoUris.length > 0) {
        const uri: string = result.photoUris[0]
        this.uploadAvatar(uri)
      }
    } catch (err) {
      console.error('Select image error:', err)
      promptAction.showToast({ message: '选择图片失败', duration: 2000 })
    }
  }

  async uploadAvatar(uri: string) {
    this.isUploading = true
    try {
      const res = await userApi.uploadAvatar(uri)
      if (res.code === 200 && res.data) {
        this.avatarUrl = res.data.avatar
        promptAction.showToast({ message: '头像上传成功', duration: 2000 })

        const user = AppStorage.get('user') as UserInfo | undefined
        if (user) {
          user.avatar = res.data.avatar
          AppStorage.setOrCreate('user', user)
        }

        setTimeout(() => {
          router.back()
        }, 1500)
      } else {
        promptAction.showToast({ message: res.message || '上传失败', duration: 2000 })
      }
    } catch (err) {
      console.error('Upload avatar error:', err)
      promptAction.showToast({ message: '上传失败', duration: 2000 })
    } finally {
      this.isUploading = false
    }
  }

  build() {
    Column() {
      Row() {
        Text('✕')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('更换头像')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('')
          .padding(16)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Column() {
        if (this.avatarUrl) {
          Image(this.getDisplayAvatarUrl())
            .width(150).height(150)
            .borderRadius(75)
            .objectFit(ImageFit.Cover)
        } else {
          Text('?')
            .width(150).height(150)
            .borderRadius(75)
            .backgroundColor('#E8F0FF')
            .fontColor('#1E6FFF')
            .fontSize(60)
            .fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
        }

        Text('点击按钮选择新头像')
          .fontSize(14).fontColor('#6B7A99')
          .margin({ top: 20 })

        Button(this.isUploading ? '上传中...' : '选择图片')
          .width(200)
          .height(48)
          .fontSize(16)
          .fontColor('#FFFFFF')
          .backgroundColor('#1E6FFF')
          .borderRadius(24)
          .margin({ top: 40 })
          .enabled(!this.isUploading)
          .onClick(() => this.selectImage())

        Column() {
          Text('提示：')
            .fontSize(14).fontColor('#1A1A2E').fontWeight(FontWeight.Medium)
          Text('• 支持 jpg、png、gif、webp 格式')
            .fontSize(12).fontColor('#6B7A99')
          Text('• 图片大小不超过 2MB')
            .fontSize(12).fontColor('#6B7A99')
        }
        .margin({ top: 40 })
        .alignItems(HorizontalAlign.Start)
      }
      .layoutWeight(1)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
