'use client'

import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, DatePicker, Button, message } from 'antd'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts'
import { EyeOutlined, LikeOutlined, MessageOutlined, BookOutlined } from '@ant-design/icons'
import { authorBookApi } from '@/lib/api'

interface BookStat {
  id: number
  title: string
  word_count: number
  read_count: number
  collect_count: number
  chapter_count: number
  status: string
}

interface StatsSummary {
  total_books: number
  total_word_count: number
  total_read_count: number
  total_collect_count: number
}

const mockTrendData = [
  { date: '周一', reads: 1200, collects: 80, comments: 45 },
  { date: '周二', reads: 1500, collects: 95, comments: 52 },
  { date: '周三', reads: 1800, collects: 120, comments: 68 },
  { date: '周四', reads: 1600, collects: 110, comments: 55 },
  { date: '周五', reads: 2100, collects: 150, comments: 78 },
  { date: '周六', reads: 2800, collects: 200, comments: 95 },
  { date: '周日', reads: 3200, collects: 240, comments: 120 },
]

export default function DataPage() {
  const [stats, setStats] = useState<StatsSummary>({
    total_books: 0,
    total_word_count: 0,
    total_read_count: 0,
    total_collect_count: 0,
  })
  const [books, setBooks] = useState<BookStat[]>([])
  const [loading, setLoading] = useState(false)

  // 加载统计数据
  const loadData = async () => {
    setLoading(true)
    try {
      const res = await authorBookApi.getAuthorStats()
      const data = res.data

      setStats({
        total_books: data.summary?.total_books || 0,
        total_word_count: data.summary?.total_word_count || 0,
        total_read_count: data.summary?.total_read_count || 0,
        total_collect_count: data.summary?.total_collect_count || 0,
      })

      setBooks(data.books || [])
    } catch (error: any) {
      message.error(error.message || '获取数据失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const statsData = [
    { title: '作品总数', value: stats.total_books, icon: <BookOutlined />, color: '#1890ff' },
    { title: '总字数', value: stats.total_word_count, icon: <EyeOutlined />, color: '#52c41a' },
    { title: '总阅读量', value: stats.total_read_count, icon: <EyeOutlined />, color: '#faad14' },
    { title: '总收藏', value: stats.total_collect_count, icon: <LikeOutlined />, color: '#eb2f96' },
  ]

  const columns = [
    { title: '作品名称', dataIndex: 'title', key: 'title' },
    { title: '字数', dataIndex: 'word_count', key: 'word_count' },
    { title: '阅读量', dataIndex: 'read_count', key: 'read_count' },
    { title: '收藏数', dataIndex: 'collect_count', key: 'collect_count' },
    { title: '章节数', dataIndex: 'chapter_count', key: 'chapter_count' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'published' ? 'success' : 'warning'}>
          {status === 'published' ? '已上架' : '审核中'}
        </Tag>
      )
    },
  ]

  const formatNumber = (num: number) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + '万'
    }
    return num.toString()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>数据看板</h2>
        <DatePicker.RangePicker />
      </div>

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
                    {formatNumber(stat.value)}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="阅读趋势">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="reads" name="阅读量" stroke="#1890ff" />
                <Line type="monotone" dataKey="collects" name="收藏数" stroke="#52c41a" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="互动数据">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="comments" name="评论数" fill="#faad14" />
                <Bar dataKey="collects" name="收藏数" fill="#52c41a" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card title="作品数据明细" style={{ marginTop: 24 }}>
        <Table
          dataSource={books}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  )
}
