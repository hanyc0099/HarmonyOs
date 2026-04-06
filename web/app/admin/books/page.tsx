'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Input, Tag, Space, Modal, Form, Select, message, Descriptions } from 'antd'
import { PlusOutlined, SearchOutlined, EyeOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { bookApi } from '@/lib/api'

interface Book {
  id: number
  title: string
  author: string
  category: string
  status: 'pending' | 'published' | 'offline'
  word_count: number
  description?: string
  cover?: string
  created_at: string
}

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'warning', text: '待审核' },
  published: { color: 'success', text: '已上架' },
  offline: { color: 'error', text: '已下架' },
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000'

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)

  const loadBooks = async () => {
    setLoading(true)
    try {
      const res = await bookApi.getBooks({ keyword: searchText })
      setBooks(res.data)
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '获取书籍列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [searchText])

  const handleAudit = async (id: number, approved: boolean) => {
    try {
      await bookApi.auditBook(id, approved ? 'approve' : 'reject')
      message.success(approved ? '已通过审核' : '已拒绝')
      loadBooks()
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '操作失败')
    }
  }

  const handleView = (book: Book) => {
    setSelectedBook(book)
    setIsViewModalOpen(true)
  }

  const formatWordCount = (count: number) => {
    if (count >= 10000) {
      return (count / 10000).toFixed(1) + '万'
    }
    return count.toString()
  }

  const getMediaUrl = (path: string | undefined) => {
    if (!path) return ''
    if (path.startsWith('http')) return path
    return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`
  }

  const columns = [
    { title: '书名', dataIndex: 'title', key: 'title' },
    { title: '作者', dataIndex: 'author', key: 'author' },
    { title: '分类', dataIndex: 'category', key: 'category' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const { color, text } = statusMap[status] || { color: 'default', text: status || '未知' }
        return <Tag color={color}>{text}</Tag>
      }
    },
    { 
      title: '字数', 
      dataIndex: 'word_count', 
      key: 'word_count',
      render: (word_count: number) => formatWordCount(word_count)
    },
    { 
      title: '上架时间', 
      dataIndex: 'created_at', 
      key: 'created_at',
      render: (date: string) => date?.split('T')[0] || date
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Book) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>查看</Button>
          {record.status === 'pending' && (
            <>
              <Button type="text" icon={<CheckOutlined />} size="small" onClick={() => handleAudit(record.id, true)}>通过</Button>
              <Button type="text" danger icon={<CloseOutlined />} size="small" onClick={() => handleAudit(record.id, false)}>拒绝</Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card title="书籍管理">
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="搜索书名/作者"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
        </div>
        <Table
          dataSource={books}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 查看书籍详情弹窗 */}
      <Modal
        title="书籍详情"
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>关闭</Button>
        ]}
        width={600}
      >
        {selectedBook && (
          <Descriptions column={1} bordered>
            {selectedBook.cover && (
              <Descriptions.Item label="封面">
                <img src={getMediaUrl(selectedBook.cover)} alt="封面" style={{ maxWidth: 100, maxHeight: 140 }} />
              </Descriptions.Item>
            )}
            <Descriptions.Item label="书名">{selectedBook.title}</Descriptions.Item>
            <Descriptions.Item label="作者">{selectedBook.author}</Descriptions.Item>
            <Descriptions.Item label="分类">{selectedBook.category}</Descriptions.Item>
            <Descriptions.Item label="简介">{selectedBook.description || '无'}</Descriptions.Item>
            <Descriptions.Item label="字数">{formatWordCount(selectedBook.word_count)}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedBook.status].color}>
                {statusMap[selectedBook.status].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="上架时间">
              {selectedBook.created_at?.split('T')[0] || selectedBook.created_at}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
