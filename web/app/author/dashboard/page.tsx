'use client'

import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Button, List, Tag, Progress, message } from 'antd'
import {
  BookOutlined,
  EyeOutlined,
  LikeOutlined,
  MessageOutlined,
  EditOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { useRouter } from 'next/navigation'
import { authorBookApi } from '@/lib/api'

interface Work {
  id: number
  title: string
  chapter: string
  wordCount: number
  progress: number
  status: string
}

interface Stats {
  totalBooks: number
  totalWordCount: number
  totalReadCount: number
  totalCollectCount: number
}

const todoList = [
  { id: 1, content: '更新最新章节', priority: 'high', deadline: '今天' },
  { id: 2, content: '回复读者评论', priority: 'medium', deadline: '今天' },
  { id: 3, content: '查看作品数据', priority: 'low', deadline: '明天' },
]

export default function AuthorDashboard() {
  const router = useRouter()
  const [works, setWorks] = useState<Work[]>([])
  const [stats, setStats] = useState<Stats>({
    totalBooks: 0,
    totalWordCount: 0,
    totalReadCount: 0,
    totalCollectCount: 0,
  })
  const [loading, setLoading] = useState(false)

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 获取作者书籍列表
      const booksRes = await authorBookApi.getAuthorBooks()
      const books = booksRes.data

      // 获取统计数据
      const statsRes = await authorBookApi.getAuthorStats()
      const statsData = statsRes.data

      setStats({
        totalBooks: statsData.summary?.total_books || 0,
        totalWordCount: statsData.summary?.total_word_count || 0,
        totalReadCount: statsData.summary?.total_read_count || 0,
        totalCollectCount: statsData.summary?.total_collect_count || 0,
      })

      // 格式化作品数据
      const formattedWorks = books.slice(0, 3).map((book: any) => ({
        id: book.id,
        title: book.title,
        chapter: `共${book.chapter_count || 0}章`,
        wordCount: book.word_count || 0,
        progress: book.chapter_count > 0 ? Math.round((book.published_count / book.chapter_count) * 100) : 0,
        status: book.is_serial ? '连载中' : '已完结',
      }))
      setWorks(formattedWorks)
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
    { title: '作品总数', value: stats.totalBooks, icon: <BookOutlined />, color: '#1890ff' },
    { title: '总字数', value: stats.totalWordCount, icon: <EditOutlined />, color: '#52c41a' },
    { title: '总阅读量', value: stats.totalReadCount, icon: <EyeOutlined />, color: '#faad14' },
    { title: '总收藏', value: stats.totalCollectCount, icon: <LikeOutlined />, color: '#eb2f96' },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>工作台</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => router.push('/author/writing')}
        >
          开始创作
        </Button>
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
                    {stat.value.toLocaleString()}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card
            title="最近更新"
            extra={<Button type="link" onClick={() => router.push('/author/works')}>查看全部</Button>}
          >
            <List
              dataSource={works}
              loading={loading}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button
                      key="edit"
                      type="primary"
                      icon={<EditOutlined />}
                      onClick={() => router.push('/author/writing')}
                    >
                      继续写作
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    title={item.title}
                    description={
                      <div>
                        <div>{item.chapter}</div>
                        <div style={{ marginTop: 8 }}>
                          <Progress percent={item.progress} size="small" style={{ width: 200 }} />
                          <Tag color={item.status === '已完结' ? 'success' : 'processing'} style={{ marginLeft: 8 }}>
                            {item.status}
                          </Tag>
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="待办事项">
            <List
              dataSource={todoList}
              renderItem={(item) => (
                <List.Item>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Tag color={item.priority === 'high' ? 'red' : item.priority === 'medium' ? 'orange' : 'default'}>
                      {item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低'}
                    </Tag>
                    <span>{item.content}</span>
                    <span style={{ color: '#999', fontSize: 12, marginLeft: 'auto' }}>{item.deadline}</span>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
