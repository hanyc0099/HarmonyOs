'use client'

import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, message } from 'antd'
import {
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  TrophyOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons'
import { dashboardApi } from '@/lib/api'

interface StatsData {
  total_users: number
  total_authors: number
  total_books: number
  published_books: number
  pending_books: number
  today_users: number
  pending_applies: number
  pending_reports: number
  pending_activities: number
}

const recentBooks = [
  { id: 1, title: '星河之上', author: '林晓雨', category: '科幻', status: 'published', date: '2024-05-10' },
  { id: 2, title: '云端漫步', author: '陈默', category: '言情', status: 'pending', date: '2024-05-28' },
  { id: 3, title: '山海异志', author: '苏白', category: '玄幻', status: 'published', date: '2024-03-15' },
  { id: 4, title: '深夜书店', author: '顾念', category: '现实', status: 'offline', date: '2024-04-02' },
]

const columns = [
  { title: '书名', dataIndex: 'title', key: 'title' },
  { title: '作者', dataIndex: 'author', key: 'author' },
  { title: '分类', dataIndex: 'category', key: 'category' },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const statusMap: Record<string, { color: string; text: string }> = {
        published: { color: 'success', text: '已上架' },
        pending: { color: 'warning', text: '待审核' },
        offline: { color: 'error', text: '已下架' },
      }
      const { color, text } = statusMap[status] || { color: 'default', text: status }
      return <Tag color={color}>{text}</Tag>
    }
  },
  { title: '上架时间', dataIndex: 'date', key: 'date' },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(false)

  // 加载统计数据
  const loadStats = async () => {
    setLoading(true)
    try {
      const res = await dashboardApi.getStats()
      setStats(res.data)
    } catch (error: any) {
      message.error(error.message || '获取统计数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStats()
  }, [])

  const statsData = [
    { title: '总用户数', value: stats?.total_users || 0, icon: <UserOutlined />, color: '#1890ff', change: 12.5 },
    { title: '书籍总数', value: stats?.total_books || 0, icon: <BookOutlined />, color: '#52c41a', change: 8.2 },
    { title: '今日新增用户', value: stats?.today_users || 0, icon: <FileTextOutlined />, color: '#faad14', change: -3.1 },
    { title: '待处理事项', value: (stats?.pending_applies || 0) + (stats?.pending_reports || 0), icon: <TrophyOutlined />, color: '#eb2f96', change: 25.0 },
  ]

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>数据概览</h2>
      
      <Row gutter={[16, 16]}>
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card loading={loading}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  background: stat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: 24
                }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{ color: '#8c8c8c', fontSize: 14 }}>{stat.title}</div>
                  <div style={{ fontSize: 28, fontWeight: 'bold', color: '#262626' }}>
                    {stat.value.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 12, color: stat.change >= 0 ? '#52c41a' : '#ff4d4f' }}>
                    {stat.change >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                    {Math.abs(stat.change)}% 较上月
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="最近上架书籍" style={{ marginTop: 24 }}>
        <Table
          dataSource={recentBooks}
          columns={columns}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  )
}
