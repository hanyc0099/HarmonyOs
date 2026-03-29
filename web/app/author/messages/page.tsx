'use client'

import { useState, useEffect } from 'react'
import { Card, List, Badge, Tabs, Button, message, Tag, Empty } from 'antd'
import { BellOutlined, MessageOutlined, CheckOutlined } from '@ant-design/icons'
import { userApi } from '@/lib/api'

interface Message {
  id: number
  type: 'system' | 'comment' | 'like' | 'follow'
  title: string
  content: string
  is_read: boolean
  created_at: string
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  // 加载消息列表
  const loadMessages = async () => {
    setLoading(true)
    try {
      // 调用后端API获取通知列表
      const res = await userApi.getNotifications()
      setMessages(res.data || [])
    } catch (error: any) {
      message.error(error.message || '获取消息失败')
      // 如果API失败，使用空数组
      setMessages([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMessages()
  }, [])

  const handleMarkAsRead = async (id: number) => {
    try {
      // 调用后端API标记已读
      await userApi.markNotificationRead(id)
      setMessages(messages.map(msg => 
        msg.id === id ? { ...msg, is_read: true } : msg
      ))
      message.success('已标记为已读')
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      // 调用后端API标记全部已读
      await userApi.markAllNotificationsRead()
      setMessages(messages.map(msg => ({ ...msg, is_read: true })))
      message.success('全部已标记为已读')
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  const filteredMessages = messages.filter(msg => {
    if (activeTab === 'all') return true
    if (activeTab === 'unread') return !msg.is_read
    return msg.type === activeTab
  })

  const unreadCount = messages.filter(msg => !msg.is_read).length

  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      system: { color: 'blue', text: '系统' },
      comment: { color: 'green', text: '评论' },
      like: { color: 'red', text: '点赞' },
      follow: { color: 'purple', text: '关注' },
    }
    const { color, text } = typeMap[type] || { color: 'default', text: type }
    return <Tag color={color}>{text}</Tag>
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>
          消息中心
          {unreadCount > 0 && (
            <Badge count={unreadCount} style={{ marginLeft: 8 }} />
          )}
        </h2>
        <Button icon={<CheckOutlined />} onClick={handleMarkAllAsRead}>
          全部已读
        </Button>
      </div>

      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'all', label: '全部消息' },
            { key: 'unread', label: `未读消息 ${unreadCount > 0 ? `(${unreadCount})` : ''}` },
            { key: 'system', label: '系统通知' },
            { key: 'comment', label: '评论回复' },
            { key: 'like', label: '点赞提醒' },
          ]}
        />

        <List
          dataSource={filteredMessages}
          loading={loading}
          locale={{ emptyText: <Empty description="暂无消息" /> }}
          renderItem={(item) => (
            <List.Item
              style={{
                background: item.is_read ? 'transparent' : '#f0f7ff',
                padding: '16px 24px',
                borderRadius: 8,
                marginBottom: 8,
              }}
              actions={[
                !item.is_read && (
                  <Button
                    key="read"
                    type="text"
                    size="small"
                    onClick={() => handleMarkAsRead(item.id)}
                  >
                    标记已读
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                avatar={
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: item.is_read ? '#f0f0f0' : '#1890ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: item.is_read ? '#999' : 'white',
                    fontSize: 18,
                  }}>
                    <BellOutlined />
                  </div>
                }
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: item.is_read ? 'normal' : 'bold' }}>
                      {item.title}
                    </span>
                    {getTypeTag(item.type)}
                    {!item.is_read && <Badge status="error" />}
                  </div>
                }
                description={
                  <div>
                    <div style={{ marginTop: 4, color: '#666' }}>{item.content}</div>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                      {item.created_at}
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  )
}
