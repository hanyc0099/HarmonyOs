'use client'

import { useState, useEffect } from 'react'
import { Layout, Menu, Button, Avatar, Dropdown, Badge } from 'antd'
import {
  DashboardOutlined,
  BookOutlined,
  EditOutlined,
  BarChartOutlined,
  MessageOutlined,
  LogoutOutlined,
  UserOutlined,
  BellOutlined
} from '@ant-design/icons'
import { useRouter, usePathname } from 'next/navigation'
import { userApi } from '@/lib/api'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: '/author/dashboard', icon: <DashboardOutlined />, label: '工作台' },
  { key: '/author/works', icon: <BookOutlined />, label: '作品管理' },
  { key: '/author/writing', icon: <EditOutlined />, label: '创作中心' },
  { key: '/author/data', icon: <BarChartOutlined />, label: '数据看板' },
  { key: '/author/messages', icon: <MessageOutlined />, label: '消息中心' },
]

export default function AuthorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const router = useRouter()
  const pathname = usePathname()

  // 获取未读通知数量
  const loadUnreadCount = async () => {
    try {
      const res = await userApi.getNotifications()
      const unread = res.data?.filter((n: any) => !n.is_read).length || 0
      setUnreadCount(unread)
    } catch (error) {
      // 忽略错误
    }
  }

  useEffect(() => {
    loadUnreadCount()
    // 每30秒刷新一次未读数量
    const interval = setInterval(loadUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      router.push('/login')
    } else if (key === 'profile') {
      router.push('/author/profile')
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        width={200}
        style={{ boxShadow: '2px 0 8px rgba(0,0,0,0.05)' }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#1890ff',
          fontSize: collapsed ? 16 : 20,
          fontWeight: 'bold',
          borderBottom: '1px solid #f0f0f0'
        }}>
          {collapsed ? '文' : '文阅作家'}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[pathname]}
          items={menuItems}
          onClick={({ key }) => router.push(key)}
        />
      </Sider>
      <Layout>
        <Header style={{
          padding: '0 24px',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
        }}>
          <Button
            type="text"
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          >
            {collapsed ? '展开' : '收起'}
          </Button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={unreadCount} size="small">
              <BellOutlined 
                style={{ fontSize: 20, cursor: 'pointer' }} 
                onClick={() => router.push('/author/messages')}
              />
            </Badge>
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleMenuClick }}
              placement="bottomRight"
            >
              <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar icon={<UserOutlined />} />
                <span>作家</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: '#fff', borderRadius: 8 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
