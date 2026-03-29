import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, WeeklyReportData, DayData } from '../../api/index'

interface ReadDay {
  day: string
  minutes: number
}

@Entry
@Component
struct WeeklyReportPage {
  @State weekData: ReadDay[] = []
  @State totalMinutes: number = 0
  @State totalBooks: number = 0
  @State avgMinutes: number = 0
  @State readingDays: number = 0
  @State preferences: string[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadWeeklyReport()
  }

  async loadWeeklyReport() {
    this.isLoading = true
    try {
      const res = await userApi.getWeeklyReport()
      if (res.code === 200 && res.data) {
        const data: WeeklyReportData = res.data
        const readDays: ReadDay[] = []
        for (let i = 0; i < data.week_data.length; i++) {
          const item = data.week_data[i]
          readDays.push({
            day: item.day,
            minutes: item.minutes
          })
        }
        this.weekData = readDays
        this.totalMinutes = data.total_minutes
        this.readingDays = data.reading_days
        this.preferences = data.preferences
        this.avgMinutes = Math.round(this.totalMinutes / 7)
        this.totalBooks = Math.floor(this.totalMinutes / 120) // 估算读完书籍数
      } else if (res.code === 401) {
        promptAction.showToast({ message: '请先登录', duration: 2000 })
        router.replaceUrl({ url: 'pages/LoginPage' })
      }
    } catch (error) {
      console.error('Load weekly report error:', error)
      promptAction.showToast({ message: '加载失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  getBarHeight(minutes: number): string {
    const maxMinutes = 120 // 最大2小时
    const percentage = Math.min((minutes / maxMinutes) * 100, 100)
    return percentage + '%'
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}小时${mins}分钟`
    }
    return `${mins}分钟`
  }

  build() {
    Column() {
      // 顶部栏
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('阅读周报')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Blank().width(52)
      }
      .width('100%').backgroundColor('#FFFFFF')
      .border({ width: { bottom: 1 }, color: '#F0F3F8' })

      Scroll() {
        Column() {
          // 统计卡片
          Column() {
            Text('本周阅读统计')
              .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 20 })

            Row() {
              this.StatItem('总时长', this.formatTime(this.totalMinutes))
              this.StatItem('读完书籍', this.totalBooks + '本')
              this.StatItem('日均时长', this.formatTime(this.avgMinutes))
            }
            .width('100%')
          }
          .width('100%')
          .padding(20)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ bottom: 12 })

          // 柱状图
          Column() {
            Text('每日阅读时长')
              .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 20 })

            Row() {
              ForEach(this.weekData, (item: ReadDay) => {
                Column() {
                  Stack({ alignContent: Alignment.Bottom }) {
                    Column()
                      .width(24)
                      .height(this.getBarHeight(item.minutes))
                      .backgroundColor('#1E6FFF')
                      .borderRadius(4)
                    Column()
                      .width(24)
                      .height('100%')
                      .backgroundColor('#F4F6FA')
                      .borderRadius(4)
                  }
                  .height(120)
                  .width(24)

                  Text(item.day)
                    .fontSize(11).fontColor('#6B7A99')
                    .margin({ top: 8 })

                  Text(item.minutes + '')
                    .fontSize(10).fontColor('#A0ABBE')
                    .margin({ top: 4 })
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)
              })
            }
            .width('100%')
            .padding({ top: 16, bottom: 8 })
          }
          .width('100%')
          .padding(20)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ bottom: 12 })

          // 阅读偏好
          Column() {
            Text('阅读偏好')
              .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 16 })

            if (this.preferences.length > 0) {
              this.PreferenceList()
            } else {
              this.PreferenceItem('科幻', 40, '#1E6FFF')
              this.PreferenceItem('历史', 30, '#E67E22')
              this.PreferenceItem('现实', 20, '#27AE60')
              this.PreferenceItem('其他', 10, '#A0ABBE')
            }
          }
          .width('100%')
          .padding(20)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
          .margin({ bottom: 12 })

          // 阅读建议
          Column() {
            Text('💡 阅读建议')
              .fontSize(16).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
              .alignSelf(ItemAlign.Start)
              .margin({ bottom: 12 })

            Text('本周阅读表现不错！建议保持每天阅读的习惯，可以尝试阅读不同类型的书籍，拓展知识面。')
              .fontSize(14).fontColor('#6B7A99').lineHeight(22)
          }
          .width('100%')
          .padding(20)
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
        }
        .padding(12)
      }
      .layoutWeight(1)
      .scrollBar(BarState.Off)
      .backgroundColor('#F4F6FA')
    }
    .width('100%').height('100%')
  }

  @Builder
  StatItem(label: string, value: string) {
    Column() {
      Text(value)
        .fontSize(20).fontWeight(FontWeight.Bold).fontColor('#1E6FFF')
      Text(label)
        .fontSize(12).fontColor('#6B7A99')
        .margin({ top: 4 })
    }
    .layoutWeight(1)
    .alignItems(HorizontalAlign.Center)
  }

  @Builder
  PreferenceItem(label: string, percentage: number, color: string) {
    Row() {
      Text(label)
        .fontSize(14).fontColor('#1A1A2E').width(50)
      Stack({ alignContent: Alignment.Start }) {
        Row()
          .width('100%').height(8)
          .backgroundColor('#F4F6FA').borderRadius(4)
        Row()
          .width(percentage + '%').height(8)
          .backgroundColor(color).borderRadius(4)
      }
      .layoutWeight(1).height(8)
      Text(percentage + '%')
        .fontSize(12).fontColor('#6B7A99').width(40).textAlign(TextAlign.End)
    }
    .width('100%')
    .margin({ bottom: 12 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  PreferenceList() {
    Column() {
      this.PreferenceItem(this.preferences[0] || '科幻', 40, '#1E6FFF')
      this.PreferenceItem(this.preferences[1] || '历史', 30, '#E67E22')
      this.PreferenceItem(this.preferences[2] || '现实', 20, '#27AE60')
      this.PreferenceItem('其他', 10, '#A0ABBE')
    }
    .width('100%')
  }
}
