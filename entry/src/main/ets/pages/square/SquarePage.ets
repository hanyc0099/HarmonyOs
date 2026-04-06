import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { BottomNav } from '../../components/BottomNav'
import { socialApi, Note, BookGroup } from '../../api/index'
import { httpClient } from '../../api/HttpClient'

@Entry
@Component
struct SquarePage {
  @State currentRoute: string = 'pages/square/SquarePage'
  @State activeTab: string = 'note'
  @State notes: Note[] = []
  @State posts: Note[] = []
  @State groups: BookGroup[] = []
  @State isLoading: boolean = false

  private tabs: string[] = ['note', 'post', 'group']
  private tabLabels: Map<string, string> = new Map([
    ['note', '读书笔记'],
    ['post', '求书帖'],
    ['group', '读书小组']
  ])

  aboutToAppear() {
    const token: string | undefined = AppStorage.get('token')
    if (!token || token.length === 0) {
      router.replaceUrl({ url: 'pages/LoginPage' })
      return
    }
    this.loadData()
  }

  onPageShow() {
    this.loadData()
  }

  async loadData() {
    this.isLoading = true
    try {
      if (this.activeTab === 'note' || this.activeTab === 'post') {
        const res = await socialApi.getNotes(this.activeTab)
        if (res.code === 200 && res.data) {
          if (this.activeTab === 'note') {
            this.notes = res.data
          } else {
            this.posts = res.data
          }
        }
      } else if (this.activeTab === 'group') {
        const res = await socialApi.getGroups()
        if (res.code === 200 && res.data) {
          this.groups = res.data
        }
      }
    } catch (err) {
      console.error('Load square data error:', err)
      promptAction.showToast({ message: '加载数据失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  onTabChange(tab: string) {
    this.activeTab = tab
    this.loadData()
  }

  formatTime(timeStr: string): string {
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

  getAvatarText(nickname: string): string {
    return nickname ? nickname.charAt(0) : '?'
  }

  @Builder
  TabBar() {
    Row() {
      ForEach(this.tabs, (tab: string) => {
        Text(this.tabLabels.get(tab) || '')
          .fontSize(14)
          .fontColor(this.activeTab === tab ? '#1E6FFF' : '#6B7A99')
          .fontWeight(this.activeTab === tab ? FontWeight.Bold : FontWeight.Normal)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
          .padding({ top: 12, bottom: 12 })
          .border({ width: { bottom: 2 }, color: this.activeTab === tab ? '#1E6FFF' : 'transparent' })
          .onClick(() => this.onTabChange(tab))
      })
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  NoteCard(item: Note) {
    Column() {
      Row() {
        if (item.user && item.user.avatar) {
          Image(httpClient.getMediaUrl(item.user.avatar))
            .width(38).height(38).borderRadius(19)
            .objectFit(ImageFit.Cover)
            .margin({ right: 10 })
        } else {
          Text(this.getAvatarText(item.user?.nickname || '匿名'))
            .width(38).height(38).borderRadius(19)
            .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
            .fontSize(15).fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center).margin({ right: 10 })
        }
        Column() {
          Text(item.user?.nickname || '匿名用户')
            .fontSize(14).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
          if (item.book_title) {
            Text('读《' + item.book_title + '》')
              .fontSize(11).fontColor('#1E6FFF').margin({ top: 2 })
          }
        }
        .alignItems(HorizontalAlign.Start).layoutWeight(1)
        Text(this.formatTime(item.created_at))
          .fontSize(11).fontColor('#A0ABBE')
      }
      .width('100%').alignItems(VerticalAlign.Center)

      Text(item.content)
        .fontSize(14).fontColor('#3A3A4E').lineHeight(22)
        .margin({ top: 10 }).maxLines(3)
        .textOverflow({ overflow: TextOverflow.Ellipsis })

      Row() {
        Text('♡ ' + item.like_count)
          .fontSize(13).fontColor('#A0ABBE').margin({ right: 20 })
        Text('💬 ' + item.comment_count)
          .fontSize(13).fontColor('#A0ABBE')
        Blank()
        Text('转发')
          .fontSize(13).fontColor('#A0ABBE')
      }
      .width('100%').margin({ top: 12 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 10 })
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
    .onClick(() => {
      router.pushUrl({ url: 'pages/square/NoteDetailPage', params: { noteId: item.id } })
    })
  }

  @Builder
  GroupCard(item: BookGroup) {
    Row() {
      Text(this.getAvatarText(item.name))
        .width(48).height(48).borderRadius(12)
        .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
        .fontSize(18).fontWeight(FontWeight.Bold)
        .textAlign(TextAlign.Center).margin({ right: 14 })
      Column() {
        Text(item.name)
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
        if (item.book_title) {
          Text('共读《' + item.book_title + '》')
            .fontSize(12).fontColor('#1E6FFF').margin({ top: 4 })
        }
        Text(item.member_count + ' 位成员')
          .fontSize(12).fontColor('#A0ABBE').margin({ top: 2 })
      }
      .alignItems(HorizontalAlign.Start).layoutWeight(1)
      Text('›')
        .fontSize(20).fontColor('#C0C8D8')
    }
    .width('100%')
    .padding(14)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 10 })
    .shadow({ radius: 3, color: 'rgba(0,0,0,0.04)', offsetY: 1 })
    .alignItems(VerticalAlign.Center)
    .onClick(() => {
      router.pushUrl({ url: 'pages/square/GroupDetailPage', params: { groupId: item.id } })
    })
  }

  @Builder
  ContentArea() {
    Scroll() {
      Column() {
        if (this.activeTab === 'note') {
          this.NotesContent()
        } else if (this.activeTab === 'post') {
          this.PostsContent()
        } else {
          this.GroupsContent()
        }
      }
      .padding({ left: 12, right: 12, top: 12, bottom: 12 })
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
    .layoutWeight(1)
  }

  @Builder
  NotesContent() {
    if (this.notes.length === 0) {
      Column() {
        Text('暂无内容')
          .fontSize(14)
          .fontColor('#A0ABBE')
      }
      .padding({ top: 50 })
    } else {
      ForEach(this.notes, (item: Note) => {
        this.NoteCard(item)
      })
    }
  }

  @Builder
  PostsContent() {
    if (this.posts.length === 0) {
      Column() {
        Text('暂无内容')
          .fontSize(14)
          .fontColor('#A0ABBE')
      }
      .padding({ top: 50 })
    } else {
      ForEach(this.posts, (item: Note) => {
        this.NoteCard(item)
      })
    }
  }

  @Builder
  GroupsContent() {
    if (this.groups.length === 0) {
      Column() {
        Text('暂无小组')
          .fontSize(14)
          .fontColor('#A0ABBE')
      }
      .padding({ top: 50 })
    } else {
      ForEach(this.groups, (item: BookGroup) => {
        this.GroupCard(item)
      })
    }
  }

  build() {
    Column() {
      Row() {
        Text('书荒广场')
          .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A2E')
        Blank()
        Text('✏️')
          .fontSize(20)
          .onClick(() => { router.pushUrl({ url: 'pages/square/CreateNotePage' }) })
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 48, bottom: 12 })
      .backgroundColor('#FFFFFF')

      this.TabBar()

      if (this.isLoading) {
        Column() {
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else {
        this.ContentArea()
      }

      BottomNav({
        currentRoute: this.currentRoute,
        onTabChange: (route: string) => {
          this.currentRoute = route
          router.replaceUrl({ url: route })
        }
      })
    }
    .width('100%').height('100%').backgroundColor('#F4F6FA')
  }
}
