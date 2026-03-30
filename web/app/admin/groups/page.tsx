'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Modal, Form, Input, message, Select } from 'antd'
import { PlusOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons'
import api, { publicBookApi } from '@/lib/api'

const adminApi = api.admin

interface BookGroup {
  id: number
  name: string
  description: string
  book_id: number | null
  book_title: string | null
  member_count: number
  creator: {
    nickname: string
  }
  created_at: string
}

interface Book {
  id: number
  title: string
  author: string
}

export default function GroupsPage() {
  const [groups, setGroups] = useState<BookGroup[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()

  const loadGroups = async () => {
    setLoading(true)
    try {
      const res = await adminApi.getBookGroups()
      setGroups(res.data || [])
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '获取小组列表失败')
    } finally {
      setLoading(false)
    }
  }

  const loadBooks = async () => {
    try {
      const res = await publicBookApi.getBookList()
      setBooks(res.data || [])
    } catch (error: unknown) {
      console.error('获取书籍列表失败', error)
    }
  }

  useEffect(() => {
    loadGroups()
    loadBooks()
  }, [])

  const handleCreate = async (values: { name: string; description: string; book_id?: number }) => {
    try {
      await adminApi.createBookGroup({
        name: values.name,
        description: values.description,
        book_id: values.book_id
      })
      message.success('小组创建成功')
      setIsModalOpen(false)
      form.resetFields()
      loadGroups()
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '创建失败')
    }
  }

  const handleView = (record: BookGroup) => {
    Modal.info({
      title: '小组详情',
      width: 500,
      content: (
        <div style={{ marginTop: 16 }}>
          <p><strong>小组名称：</strong>{record.name}</p>
          <p><strong>描述：</strong>{record.description}</p>
          <p><strong>共读书籍：</strong>{record.book_title || '未设置'}</p>
          <p><strong>成员数：</strong>{record.member_count}</p>
          <p><strong>创建者：</strong>{record.creator?.nickname}</p>
          <p><strong>创建时间：</strong>{new Date(record.created_at).toLocaleString('zh-CN')}</p>
        </div>
      ),
    })
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '删除小组',
      content: '确定要删除这个读书小组吗？此操作不可恢复。',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await adminApi.deleteBookGroup(id)
          message.success('删除成功')
          loadGroups()
        } catch (error: unknown) {
          const err = error as Error
          message.error(err.message || '删除失败')
        }
      },
    })
  }

  const columns = [
    { title: '小组名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { 
      title: '共读书籍', 
      dataIndex: 'book_title', 
      key: 'book_title',
      render: (book_title: string) => book_title ? <Tag color="blue">{book_title}</Tag> : <Tag>未设置</Tag>
    },
    { title: '成员数', dataIndex: 'member_count', key: 'member_count' },
    { title: '创建者', dataIndex: ['creator', 'nickname'], key: 'creator' },
    { 
      title: '创建时间', 
      dataIndex: 'created_at', 
      key: 'created_at',
      render: (created_at: string) => new Date(created_at).toLocaleString('zh-CN')
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: BookGroup) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>
            查看
          </Button>
          <Button type="text" danger icon={<DeleteOutlined />} size="small" onClick={() => handleDelete(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="读书小组管理"
        styles={{ bodyStyle: { paddingTop: 0 } }}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
            创建小组
          </Button>
        }
      >
        <Table
          dataSource={groups}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="创建读书小组"
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => {
          setIsModalOpen(false)
          form.resetFields()
        }}
        okText="创建"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label="小组名称"
            rules={[{ required: true, message: '请输入小组名称' }]}
          >
            <Input placeholder="请输入小组名称" />
          </Form.Item>
          <Form.Item
            name="description"
            label="小组描述"
            rules={[{ required: true, message: '请输入小组描述' }]}
          >
            <Input.TextArea rows={4} placeholder="请输入小组描述" />
          </Form.Item>
          <Form.Item
            name="book_id"
            label="共读书籍"
          >
            <Select
              placeholder="请选择共读书籍（可选）"
              allowClear
              showSearch
              optionFilterProp="children"
            >
              {books.map(book => (
                <Select.Option key={book.id} value={book.id}>
                  {book.title} - {book.author}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
