import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'

@Entry
@Component
struct ReportPage {
  @State reports: ReportItem[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadReports()
  }

  async loadReports() {
    this.isLoading = true
    try {
      // TODO: 调用获取举报记录API
      // 模拟数据
      this.reports = [
        { id: 1, type: '内容违规', content: '笔记内容涉及不当言论', status: 'pending', time: '2024-01-15' },
        { id: 2, type: '侵权投诉', content: '未经授权转载', status: 'resolved', time: '2024-01-10' },
      ]
    } catch (error) {
      console.error('Load reports error:', error)
    } finally {
      this.isLoading = false
    }
  }

  getStatusText(status: string): string {
    const statusMap: Map<string, string> = new Map([
      ['pending', '处理中'],
      ['resolved', '已处理'],
      ['rejected', '已驳回']
    ])
    return statusMap.get(status) || status
  }

  getStatusColor(status: string): string {
    const colorMap: Map<string, string> = new Map([
      ['pending', '#F39C12'],
      ['resolved', '#27AE60'],
      ['rejected', '#E74C3C']
    ])
    return colorMap.get(status) || '#A0ABBE'
  }

  build() {
    Column() {
      // 顶部栏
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
          Text('加载中...')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.reports.length === 0) {
        Column() {
          Text('暂无举报记录')
            .fontSize(14).fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        Scroll() {
          Column() {
            ForEach(this.reports, (item: ReportItem) => {
              Column() {
                Row() {
                  Text(item.type)
                    .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
                    .layoutWeight(1)
                  Text(this.getStatusText(item.status))
                    .fontSize(12).fontColor(this.getStatusColor(item.status))
                    .padding({ left: 8, right: 8, top: 2, bottom: 2 })
                    .backgroundColor('#F4F6FA')
                    .borderRadius(4)
                }
                .width('100%')
                .margin({ bottom: 8 })

                Text(item.content)
                  .fontSize(13).fontColor('#6B7A99')
                  .margin({ bottom: 8 })

                Text(item.time)
                  .fontSize(11).fontColor('#A0ABBE')
              }
              .width('100%')
              .padding(16)
              .backgroundColor('#FFFFFF')
              .borderRadius(12)
              .margin({ bottom: 12 })
            })
          }
          .padding(16)
        }
        .layoutWeight(1)
        .scrollBar(BarState.Off)
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%').height('100%')
  }
}

interface ReportItem {
  id: number
  type: string
  content: string
  status: string
  time: string
}
