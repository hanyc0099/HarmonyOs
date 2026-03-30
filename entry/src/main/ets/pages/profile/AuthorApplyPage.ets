import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, AuthorApplyStatus } from '../../api/index'

@Entry
@Component
struct AuthorApplyPage {
  @State intro: string = ''
  @State isLoading: boolean = false
  @State applyStatus: AuthorApplyStatus | null = null
  @State isSubmitting: boolean = false

  aboutToAppear() {
    this.loadApplyStatus()
  }

  async loadApplyStatus() {
    this.isLoading = true
    try {
      const res = await userApi.getAuthorApplyStatus()
      if (res.code === 200 && res.data) {
        this.applyStatus = res.data
      }
    } catch (error) {
      console.error('Load apply status error:', error)
    } finally {
      this.isLoading = false
    }
  }

  async handleSubmit() {
    if (!this.intro.trim()) {
      promptAction.showToast({ message: '请填写创作简介', duration: 2000 })
      return
    }

    if (this.intro.trim().length < 20) {
      promptAction.showToast({ message: '创作简介至少20个字', duration: 2000 })
      return
    }

    this.isSubmitting = true
    try {
      const res = await userApi.applyAuthor(this.intro.trim())
      if (res.code === 200) {
        promptAction.showToast({ message: '申请已提交，请等待审核', duration: 2000 })
        this.loadApplyStatus()
      } else {
        promptAction.showToast({ message: res.message || '申请失败', duration: 2000 })
      }
    } catch (error) {
      console.error('Apply author error:', error)
      promptAction.showToast({ message: '网络错误，请稍后重试', duration: 2000 })
    } finally {
      this.isSubmitting = false
    }
  }

  getStatusColor(): string {
    if (!this.applyStatus) return '#A0ABBE'
    switch (this.applyStatus.status) {
      case 'pending':
        return '#FA8C16'
      case 'approved':
        return '#52C41A'
      case 'rejected':
        return '#F5222D'
      default:
        return '#A0ABBE'
    }
  }

  getStatusText(): string {
    if (!this.applyStatus) return ''
    switch (this.applyStatus.status) {
      case 'pending':
        return '审核中'
      case 'approved':
        return '已通过'
      case 'rejected':
        return '已拒绝'
      default:
        return ''
    }
  }

  @Builder
  StatusCard() {
    Column() {
      Row() {
        Text('申请状态')
          .fontSize(15)
          .fontColor('#1A1A2E')
          .fontWeight(FontWeight.Medium)
        Blank()
        Text(this.getStatusText())
          .fontSize(14)
          .fontColor(this.getStatusColor())
          .fontWeight(FontWeight.Medium)
      }
      .width('100%')
      .margin({ bottom: 12 })

      if (this.applyStatus?.status === 'pending') {
        Row() {
          Text('您的申请正在审核中，请耐心等待...')
            .fontSize(13)
            .fontColor('#6B7A99')
        }
        .width('100%')
      } else if (this.applyStatus?.status === 'rejected') {
        Column() {
          Row() {
            Text('拒绝原因：')
              .fontSize(13)
              .fontColor('#6B7A99')
          }
          .width('100%')
          .margin({ bottom: 4 })
          Row() {
            Text(this.applyStatus?.remark || '不符合平台要求')
              .fontSize(13)
              .fontColor('#F5222D')
          }
          .width('100%')
        }
        .width('100%')
        .alignItems(HorizontalAlign.Start)
      }

      if (this.applyStatus?.created_at) {
        Row() {
          Text('申请时间：' + this.applyStatus.created_at.split(' ')[0])
            .fontSize(12)
            .fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .width('100%')
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 16 })
  }

  @Builder
  ApplyForm() {
    Column() {
      Text('创作简介')
        .fontSize(15)
        .fontColor('#1A1A2E')
        .fontWeight(FontWeight.Medium)
        .alignSelf(ItemAlign.Start)
        .margin({ bottom: 8 })

      TextArea({ placeholder: '请简要介绍您的创作经历、擅长领域或创作计划（至少20字）', text: this.intro })
        .width('100%')
        .height(150)
        .fontSize(14)
        .fontColor('#1A1A2E')
        .placeholderColor('#A0ABBE')
        .backgroundColor('#F4F6FA')
        .borderRadius(10)
        .onChange((value: string) => {
          this.intro = value
        })

      Text(`${this.intro.length}/500`)
        .fontSize(12)
        .fontColor('#A0ABBE')
        .alignSelf(ItemAlign.End)
        .margin({ top: 4 })

      Button(this.isSubmitting ? '提交中...' : '提交申请')
        .width('100%')
        .height(48)
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor('#FFFFFF')
        .backgroundColor(this.isSubmitting ? '#7AAEFF' : '#1E6FFF')
        .borderRadius(10)
        .margin({ top: 24 })
        .enabled(!this.isSubmitting)
        .onClick(() => this.handleSubmit())
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
  }

  @Builder
  ApprovedCard() {
    Column() {
      Row() {
        Text('✓')
          .fontSize(24)
          .fontColor('#52C41A')
          .margin({ right: 12 })
        Column() {
          Text('您已是认证作家')
            .fontSize(16)
            .fontColor('#1A1A2E')
            .fontWeight(FontWeight.Medium)
          Text('可以在Web端创作中心发布作品')
            .fontSize(13)
            .fontColor('#6B7A99')
            .margin({ top: 4 })
        }
        .alignItems(HorizontalAlign.Start)
        .layoutWeight(1)
      }
      .width('100%')
      .alignItems(VerticalAlign.Center)
    }
    .width('100%')
    .padding(20)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(20)
          .fontColor('#1A1A2E')
          .padding(16)
          .onClick(() => { router.back() })
        Text('申请成为作家')
          .fontSize(17)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1A1A2E')
        Blank()
      }
      .width('100%')
      .backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(40)
            .height(40)
            .color('#1E6FFF')
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            Text('作家认证')
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor('#1A1A2E')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 8 })

            Text('成为认证作家后，您可以在平台发布原创作品')
              .fontSize(14)
              .fontColor('#6B7A99')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 24 })

            if (this.applyStatus?.is_author) {
              this.ApprovedCard()
            } else if (this.applyStatus?.status && this.applyStatus.status !== 'rejected') {
              this.StatusCard()
            } else {
              this.ApplyForm()
              if (this.applyStatus?.status === 'rejected') {
                this.StatusCard()
              }
            }
          }
          .width('100%')
          .padding(16)
        }
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F4F6FA')
  }
}
