import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { userApi, Notification } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct NotificationPage {
  @State notifications: Notification[] = []
  @State isLoading: boolean = false

  aboutToAppear() {
    this.loadNotifications()
  }

  async loadNotifications() {
    this.isLoading = true
    try {
      const res = await userApi.getNotifications()
      if (res.code === 200 && res.data) {
        this.notifications = res.data
      }
    } catch (err) {
      console.error('Load notifications error:', err)
    } finally {
      this.isLoading = false
    }
  }

  async markAsRead(id: number) {
    try {
      await userApi.markNotificationRead(id)
      const index = this.notifications.findIndex(n => n.id === id)
      if (index !== -1) {
        const notification = this.notifications[index]
        const updatedNotification: Notification = {
          id: notification.id,
          type: notification.type,
          title: notification.title,
          content: notification.content,
          is_read: true,
          created_at: notification.created_at,
          target_type: notification.target_type,
          target_id: notification.target_id
        }
        this.notifications[index] = updatedNotification
      }
    } catch (err) {
      console.error('Mark as read error:', err)
    }
  }

  async markAllAsRead() {
    try {
      await userApi.markAllNotificationsRead()
      const updatedList: Notification[] = []
      for (let i = 0; i < this.notifications.length; i++) {
        const n = this.notifications[i]
        const updated: Notification = {
          id: n.id,
          type: n.type,
          title: n.title,
          content: n.content,
          is_read: true,
          created_at: n.created_at,
          target_type: n.target_type,
          target_id: n.target_id
        }
        updatedList.push(updated)
      }
      this.notifications = updatedList
      promptAction.showToast({ message: '已全部标记为已读', duration: 2000 })
    } catch (err) {
      console.error('Mark all as read error:', err)
    }
  }

  formatTime(timeStr: string): string {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (hours < 1) return '刚刚'
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return date.toLocaleDateString()
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'system':
        return '🔔'
      case 'activity':
        return '📅'
      case 'like':
        return '❤️'
      case 'comment':
        return '💬'
      case 'follow':
        return '👤'
      case 'report':
        return '📋'
      case 'content_audit':
        return '📝'
      default:
        return '📢'
    }
  }

  handleNotificationClick(item: Notification) {
    if (!item.is_read) {
      this.markAsRead(item.id)
    }

    if (item.target_type && item.target_id) {
      switch (item.target_type) {
        case 'note':
          router.pushUrl({ url: 'pages/square/NoteDetailPage', params: { noteId: item.target_id } })
          break
        case 'book':
          router.pushUrl({ url: 'pages/read/BookDetailPage', params: { bookId: item.target_id } })
          break
        case 'user':
          router.pushUrl({ url: 'pages/UserSearchPage' })
          break
        case 'activity':
          break
        case 'report':
          router.pushUrl({ url: 'pages/profile/ReportPage' })
          break
        default:
          break
      }
    }
  }

  @Builder
  NotificationItem(item: Notification) {
    Row() {
      Text(this.getNotificationIcon(item.type))
        .fontSize(24)
        .margin({ right: 12 })

      Column() {
        Row() {
          Text(item.title)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1A1A2E')
            .layoutWeight(1)

          if (!item.is_read) {
            Circle()
              .width(8)
              .height(8)
              .fill('#E74C3C')
          }
        }
        .width('100%')

        Text(item.content)
          .fontSize(13)
          .fontColor('#6B7A99')
          .margin({ top: 4 })
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text(this.formatTime(item.created_at))
          .fontSize(11)
          .fontColor('#A0ABBE')
          .margin({ top: 4 })
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
    }
    .width('100%')
    .padding(16)
    .backgroundColor(item.is_read ? '#FFFFFF' : '#F8FAFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
    .alignItems(VerticalAlign.Center)
    .onClick(() => this.handleNotificationClick(item))
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(20).fontColor('#1A1A2E').padding(16)
          .onClick(() => { router.back() })
        Text('通知消息')
          .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
          .layoutWeight(1).textAlign(TextAlign.Center)
        Text('全部已读')
          .fontSize(14).fontColor('#1E6FFF').padding(16)
          .onClick(() => this.markAllAsRead())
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
      } else if (this.notifications.length === 0) {
        Column() {
          Text('暂无通知')
            .fontSize(16).fontColor('#A0ABBE')
          Text('有新的消息会第一时间通知您')
            .fontSize(12).fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(this.notifications, (item: Notification) => {
            ListItem() {
              this.NotificationItem(item)
            }
          })
        }
        .width('100%')
        .layoutWeight(1)
        .divider({ strokeWidth: 0 })
        .backgroundColor('#F4F6FA')
      }
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
