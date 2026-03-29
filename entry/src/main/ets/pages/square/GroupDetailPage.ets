import { router } from '@kit.ArkUI'
import { promptAction } from '@kit.ArkUI'
import { socialApi, BookGroup, GroupMember } from '../../api/index'

@Entry
@Component
struct GroupDetailPage {
  @State groupId: number = 0
  @State groupInfo: BookGroup | null = null
  @State members: GroupMember[] = []
  @State isLoading: boolean = true
  @State isJoining: boolean = false
  @State activeTab: string = 'info'

  aboutToAppear() {
    const params = router.getParams() as Record<string, number>
    if (params && params['groupId']) {
      this.groupId = params['groupId']
      this.loadData()
    }
  }

  async loadData() {
    this.isLoading = true
    try {
      const res = await socialApi.getGroupDetail(this.groupId)
      if (res.code === 200 && res.data) {
        this.groupInfo = res.data
        this.loadMembers()
      } else {
        promptAction.showToast({ message: res.message || '获取小组信息失败', duration: 2000 })
      }
    } catch (err) {
      console.error('Load group info error:', err)
      promptAction.showToast({ message: '获取小组信息失败', duration: 2000 })
    } finally {
      this.isLoading = false
    }
  }

  async loadMembers() {
    try {
      const res = await socialApi.getGroupMembers(this.groupId)
      if (res.code === 200 && res.data) {
        this.members = res.data
      }
    } catch (err) {
      console.error('Load members error:', err)
    }
  }

  async joinGroup() {
    if (this.isJoining || !this.groupInfo) {
      return
    }

    if (this.groupInfo.is_member) {
      promptAction.showToast({ message: '您已经是该小组成员', duration: 2000 })
      return
    }

    this.isJoining = true
    try {
      const res = await socialApi.joinGroup(this.groupId)
      if (res.code === 200) {
        promptAction.showToast({ message: '加入成功', duration: 2000 })
        if (this.groupInfo) {
          this.groupInfo.is_member = true
          this.groupInfo.member_count += 1
        }
        this.loadMembers()
      } else {
        promptAction.showToast({ message: res.message || '加入失败', duration: 2000 })
      }
    } catch (err) {
      console.error('Join group error:', err)
      promptAction.showToast({ message: '加入失败，请重试', duration: 2000 })
    } finally {
      this.isJoining = false
    }
  }

  getAvatarText(name: string): string {
    return name ? name.charAt(0) : '?'
  }

  formatTime(timeStr: string): string {
    const date = new Date(timeStr)
    return date.toLocaleDateString()
  }

  @Builder
  TabBar() {
    Row() {
      Text('小组信息')
        .fontSize(14)
        .fontColor(this.activeTab === 'info' ? '#1E6FFF' : '#6B7A99')
        .fontWeight(this.activeTab === 'info' ? FontWeight.Bold : FontWeight.Normal)
        .layoutWeight(1)
        .textAlign(TextAlign.Center)
        .padding({ top: 12, bottom: 12 })
        .border({ width: { bottom: 2 }, color: this.activeTab === 'info' ? '#1E6FFF' : 'transparent' })
        .onClick(() => { this.activeTab = 'info' })

      Text('成员列表')
        .fontSize(14)
        .fontColor(this.activeTab === 'members' ? '#1E6FFF' : '#6B7A99')
        .fontWeight(this.activeTab === 'members' ? FontWeight.Bold : FontWeight.Normal)
        .layoutWeight(1)
        .textAlign(TextAlign.Center)
        .padding({ top: 12, bottom: 12 })
        .border({ width: { bottom: 2 }, color: this.activeTab === 'members' ? '#1E6FFF' : 'transparent' })
        .onClick(() => { this.activeTab = 'members' })
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .border({ width: { bottom: 1 }, color: '#F0F3F8' })
  }

  @Builder
  InfoContent() {
    Scroll() {
      Column() {
        Column() {
          Text(this.getAvatarText(this.groupInfo?.name || ''))
            .width(80)
            .height(80)
            .borderRadius(20)
            .backgroundColor('#E8F0FF')
            .fontColor('#1E6FFF')
            .fontSize(32)
            .fontWeight(FontWeight.Bold)
            .textAlign(TextAlign.Center)
            .margin({ top: 30 })

          Text(this.groupInfo?.name || '')
            .fontSize(22)
            .fontWeight(FontWeight.Bold)
            .fontColor('#1A1A2E')
            .margin({ top: 16 })

          Text(`${this.groupInfo?.member_count || 0} 位成员`)
            .fontSize(14)
            .fontColor('#A0ABBE')
            .margin({ top: 8 })

          if (this.groupInfo?.description) {
            Text(this.groupInfo.description)
              .fontSize(14)
              .fontColor('#6B7A99')
              .margin({ top: 16, left: 24, right: 24 })
              .textAlign(TextAlign.Center)
              .maxLines(3)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }

          Row() {
            Text('创建者: ')
              .fontSize(13)
              .fontColor('#A0ABBE')
            Text(this.groupInfo?.creator?.nickname || '未知')
              .fontSize(13)
              .fontColor('#1E6FFF')
          }
          .margin({ top: 12 })

          if (this.groupInfo?.book_title) {
            Row() {
              Text('共读书籍: ')
                .fontSize(13)
                .fontColor('#A0ABBE')
              Text('《' + this.groupInfo.book_title + '》')
                .fontSize(13)
                .fontColor('#1E6FFF')
            }
            .margin({ top: 8 })
          }

          Text('创建时间: ' + this.formatTime(this.groupInfo?.created_at || ''))
            .fontSize(12)
            .fontColor('#A0ABBE')
            .margin({ top: 8 })
        }
        .width('100%')
        .padding({ bottom: 24 })
        .backgroundColor('#FFFFFF')
        .borderRadius(12)
        .margin({ top: 12, left: 12, right: 12 })

        Button(this.groupInfo?.is_member ? '已加入' : (this.isJoining ? '加入中...' : '加入小组'))
          .width('90%')
          .height(48)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .backgroundColor(this.groupInfo?.is_member ? '#A0ABBE' : '#1E6FFF')
          .margin({ top: 24, left: 16, right: 16 })
          .enabled(!this.groupInfo?.is_member && !this.isJoining)
          .onClick(() => {
            this.joinGroup()
          })
      }
      .width('100%')
      .padding({ bottom: 24 })
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
    .layoutWeight(1)
  }

  @Builder
  MemberItem(member: GroupMember) {
    Row() {
      if (member.user.avatar) {
        Image(member.user.avatar)
          .width(44).height(44).borderRadius(22)
          .objectFit(ImageFit.Cover)
      } else {
        Text(this.getAvatarText(member.user.nickname))
          .width(44).height(44).borderRadius(22)
          .backgroundColor('#E8F0FF').fontColor('#1E6FFF')
          .fontSize(18).fontWeight(FontWeight.Bold)
          .textAlign(TextAlign.Center)
      }

      Column() {
        Text(member.user.nickname)
          .fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A2E')
        Text(member.role === 'admin' ? '管理员' : '成员')
          .fontSize(12).fontColor(member.role === 'admin' ? '#1E6FFF' : '#A0ABBE')
          .margin({ top: 2 })
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)
      .margin({ left: 12 })

      Text(this.formatTime(member.joined_at))
        .fontSize(12).fontColor('#A0ABBE')
    }
    .width('100%')
    .padding(14)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ bottom: 8 })
    .alignItems(VerticalAlign.Center)
  }

  @Builder
  MembersContent() {
    Scroll() {
      Column() {
        if (this.members.length === 0) {
          Column() {
            Text('暂无成员')
              .fontSize(14)
              .fontColor('#A0ABBE')
          }
          .padding({ top: 50 })
        } else {
          ForEach(this.members, (member: GroupMember) => {
            this.MemberItem(member)
          })
        }
      }
      .width('100%')
      .padding({ left: 12, right: 12, top: 12, bottom: 12 })
    }
    .scrollBar(BarState.Off)
    .backgroundColor('#F4F6FA')
    .layoutWeight(1)
  }

  build() {
    Column() {
      Row() {
        Text('←')
          .fontSize(24)
          .fontColor('#1A1A2E')
          .onClick(() => {
            router.back()
          })

        Text('小组详情')
          .fontSize(18)
          .fontColor('#1A1A2E')
          .fontWeight(FontWeight.Medium)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Blank()
          .width(24)
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 48, bottom: 12 })
      .backgroundColor('#FFFFFF')

      if (this.isLoading) {
        Column() {
          LoadingProgress()
            .width(40)
            .height(40)
            .color('#1E6FFF')
          Text('加载中...')
            .fontSize(14)
            .fontColor('#A0ABBE')
            .margin({ top: 12 })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      } else if (this.groupInfo) {
        this.TabBar()

        if (this.activeTab === 'info') {
          this.InfoContent()
        } else {
          this.MembersContent()
        }
      } else {
        Column() {
          Text('小组不存在')
            .fontSize(16)
            .fontColor('#FF4D4F')
          Button('返回')
            .fontSize(14)
            .fontColor('#1E6FFF')
            .backgroundColor('transparent')
            .margin({ top: 20 })
            .onClick(() => {
              router.back()
            })
        }
        .layoutWeight(1)
        .justifyContent(FlexAlign.Center)
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F4F6FA')
  }
}
