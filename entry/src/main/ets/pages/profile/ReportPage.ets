import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { socialApi, Report } from '../../api/index'

@Entry
@Component
struct ReportPage {
  @State reports: Report[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadReports()
  }

  async loadReports() {
    this.isLoading = true
    try {
      const res = await socialApi.getReports()
      if (res.code === 200 && res.data) {
        this.reports = res.data
      } else {
        this.reports = []
      }
    } catch (error) {
      console.error('Load reports error:', error)
      promptAction.showToast({ message: '加载失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  getStatusColor(status: string): string {
    const colorMap: Map<string, string> = new Map([
      ['pending', '#F39C12'],
      ['processed', '#27AE60'],
      ['ignored', '#A0ABBE']
    ])
    return colorMap.get(status) || '#A0ABBE'
  }

  formatTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    return date.toLocaleDateString()
  }

  @Builder
  ReportItem(item: Report) {
    Column() {
      Row() {
        Text(item.target_type_display || item.target_type)
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          .layoutWeight(1)
        Text(item.status_display || item.status)
          .fontSize(12).fontColor(this.getStatusColor(item.status))
          .padding({ left: 8, right: 8, top: 2, bottom: 2 })
          .backgroundColor('#F4F6FA')
          .borderRadius(4)
      }
      .width('100%')
      .margin({ bottom: 8 })

      Text(item.reason)
        .fontSize(13).fontColor('#6B7A99')
        .margin({ bottom: 4 })

      if (item.description) {
        Text(item.description)
          .fontSize(12).fontColor('#A0ABBE')
          .margin({ bottom: 4 })
      }

      Text('提交时间: ' + this.formatTime(item.created_at))
        .fontSize(11).fontColor('#A0ABBE')
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 12 })
    .alignItems(HorizontalAlign.Start)
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('举报记录')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Blank().width(52)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(40).height(40).color('#1E6FFF')
          Text('加载中...')
            .fontSize(14).fontColor('#A0ABBE')
            .margin({ top: 12 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.reports.length === 0) {
        Column() {
          Text('暂无举报记录')
            .fontSize(14).fontColor('#A0ABBE')
          Text('您提交的举报将会在这里显示')
            .fontSize(12).fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.reports, (item: Report) => {
            ListItem() {
              this.ReportItem(item)
            }
          })
        }
        .width('100%')
        .layoutWeight(1)
        .padding({ left: 16, right: 16, top: 12 })
        .divider({ strokeWidth: 0 })
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
