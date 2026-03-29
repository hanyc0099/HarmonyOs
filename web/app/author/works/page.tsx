'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Progress, Modal, Form, Input, Select, message, Descriptions, Radio, Upload } from 'antd'
import { PlusOutlined, EditOutlined, EyeOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { authorBookApi } from '@/lib/api'

interface Book {
  id: number
  title: string
  category: string
  status: 'pending' | 'published' | 'offline'
  word_count: number
  chapter_count: number
  published_count: number
  read_count: number
  collect_count: number
  is_serial: boolean
  created_at: string
  description?: string
  cover?: string
}

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'warning', text: '审核中' },
  published: { color: 'success', text: '已上架' },
  offline: { color: 'error', text: '已下架' },
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://192.168.10.3:8000'

export default function WorksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [form] = Form.useForm()
  const [editForm] = Form.useForm()
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null)

  const loadBooks = async () => {
    setLoading(true)
    try {
      const res = await authorBookApi.getAuthorBooks()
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
  }, [])

  const uploadCover = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'cover')

    const token = localStorage.getItem('token')
    const response = await fetch(`${API_BASE}/api/users/upload/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || '封面上传失败')
    }

    const data = await response.json()
    return data.url || data.path || ''
  }

  const handleCreate = async (values: { 
    title: string; 
    category: string; 
    description?: string;
    is_serial: boolean 
  }) => {
    try {
      let coverUrl = ''
      if (coverFile) {
        coverUrl = await uploadCover(coverFile)
      }

      await authorBookApi.createBook({
        title: values.title,
        category: values.category,
        description: values.description || '',
        cover: coverUrl,
        is_serial: values.is_serial,
      })
      message.success('书籍创建成功')
      setIsModalOpen(false)
      form.resetFields()
      setCoverFile(null)
      loadBooks()
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '创建失败')
    }
  }

  const handleEdit = async (values: { 
    title: string; 
    category: string; 
    description?: string;
    is_serial: boolean 
  }) => {
    if (!selectedBook) return
    
    try {
      let coverUrl = selectedBook.cover || ''
      if (editCoverFile) {
        coverUrl = await uploadCover(editCoverFile)
      }

      await authorBookApi.updateBook(selectedBook.id, {
        title: values.title,
        category: values.category,
        description: values.description || '',
        cover: coverUrl,
        is_serial: values.is_serial,
      })
      message.success('书籍更新成功')
      setIsEditModalOpen(false)
      editForm.resetFields()
      setEditCoverFile(null)
      loadBooks()
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '更新失败')
    }
  }

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: '删除书籍',
      content: '确定要删除这本书籍吗？此操作不可恢复。',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await authorBookApi.deleteBook(id)
          message.success('删除成功')
          loadBooks()
        } catch (error: unknown) {
          const err = error as Error
          message.error(err.message || '删除失败')
        }
      },
    })
  }

  const handleView = (book: Book) => {
    setSelectedBook(book)
    setIsViewModalOpen(true)
  }

  const handleEditClick = (book: Book) => {
    setSelectedBook(book)
    editForm.setFieldsValue({
      title: book.title,
      category: book.category,
      description: book.description,
      is_serial: book.is_serial,
    })
    setEditCoverFile(null)
    setIsEditModalOpen(true)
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
    { title: '分类', dataIndex: 'category', key: 'category' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const { color, text } = statusMap[status]
        return <Tag color={color}>{text}</Tag>
      }
    },
    { title: '字数', dataIndex: 'word_count', key: 'word_count', render: (v: number) => formatWordCount(v) },
    { title: '章节数', dataIndex: 'chapter_count', key: 'chapter_count' },
    {
      title: '进度',
      dataIndex: 'published_count',
      key: 'progress',
      render: (published: number, record: Book) => {
        const percent = record.chapter_count > 0 ? Math.round((published / record.chapter_count) * 100) : 0
        return <Progress percent={percent} size="small" />
      }
    },
    {
      title: '连载状态',
      dataIndex: 'is_serial',
      key: 'is_serial',
      render: (is_serial: boolean) => (
        <Tag color={is_serial ? 'processing' : 'success'}>
          {is_serial ? '连载中' : '已完结'}
        </Tag>
      )
    },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at' },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Book) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>查看</Button>
          <Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleEditClick(record)}>编辑</Button>
          <Button type="text" danger icon={<DeleteOutlined />} size="small" onClick={() => handleDelete(record.id)}>删除</Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="书籍管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
            新建书籍
          </Button>
        }
      >
        <Table
          dataSource={books}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 新建书籍弹窗 */}
      <Modal
        title="新建书籍"
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => { setIsModalOpen(false); setCoverFile(null) }}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="title" label="书名" rules={[{ required: true, message: '请输入书名' }]}>
            <Input placeholder="请输入书名" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder="请选择分类" options={[
              { value: '科幻', label: '科幻' },
              { value: '言情', label: '言情' },
              { value: '玄幻', label: '玄幻' },
              { value: '历史', label: '历史' },
              { value: '现实', label: '现实' },
              { value: '悬疑', label: '悬疑' },
              { value: '武侠', label: '武侠' },
              { value: '仙侠', label: '仙侠' },
            ]} />
          </Form.Item>
          <Form.Item label="封面图片">
            <Upload
              beforeUpload={(file) => {
                setCoverFile(file)
                return false
              }}
              showUploadList={false}
              accept="image/*"
            >
              <Button icon={<UploadOutlined />}>选择封面图片</Button>
            </Upload>
            {coverFile && <span style={{ marginLeft: 8 }}>{coverFile.name}</span>}
          </Form.Item>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={4} placeholder="请输入书籍简介" />
          </Form.Item>
          <Form.Item name="is_serial" label="连载状态" initialValue={true}>
            <Radio.Group>
              <Radio value={true}>连载中</Radio>
              <Radio value={false}>已完结</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑书籍弹窗 */}
      <Modal
        title="编辑书籍"
        open={isEditModalOpen}
        onOk={() => editForm.submit()}
        onCancel={() => { setIsEditModalOpen(false); setEditCoverFile(null) }}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Form.Item name="title" label="书名" rules={[{ required: true, message: '请输入书名' }]}>
            <Input placeholder="请输入书名" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder="请选择分类" options={[
              { value: '科幻', label: '科幻' },
              { value: '言情', label: '言情' },
              { value: '玄幻', label: '玄幻' },
              { value: '历史', label: '历史' },
              { value: '现实', label: '现实' },
              { value: '悬疑', label: '悬疑' },
              { value: '武侠', label: '武侠' },
              { value: '仙侠', label: '仙侠' },
            ]} />
          </Form.Item>
          <Form.Item label="封面图片">
            {selectedBook?.cover && !editCoverFile && (
              <div style={{ marginBottom: 8 }}>
                <img src={getMediaUrl(selectedBook.cover)} alt="当前封面" style={{ maxWidth: 100, maxHeight: 140 }} />
              </div>
            )}
            <Upload
              beforeUpload={(file) => {
                setEditCoverFile(file)
                return false
              }}
              showUploadList={false}
              accept="image/*"
            >
              <Button icon={<UploadOutlined />}>更换封面图片</Button>
            </Upload>
            {editCoverFile && <span style={{ marginLeft: 8 }}>{editCoverFile.name}</span>}
          </Form.Item>
          <Form.Item name="description" label="简介">
            <Input.TextArea rows={4} placeholder="请输入书籍简介" />
          </Form.Item>
          <Form.Item name="is_serial" label="连载状态">
            <Radio.Group>
              <Radio value={true}>连载中</Radio>
              <Radio value={false}>已完结</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>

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
            <Descriptions.Item label="分类">{selectedBook.category}</Descriptions.Item>
            <Descriptions.Item label="简介">{selectedBook.description || '无'}</Descriptions.Item>
            <Descriptions.Item label="字数">{formatWordCount(selectedBook.word_count)}</Descriptions.Item>
            <Descriptions.Item label="章节数">{selectedBook.chapter_count}</Descriptions.Item>
            <Descriptions.Item label="阅读量">{selectedBook.read_count}</Descriptions.Item>
            <Descriptions.Item label="收藏数">{selectedBook.collect_count}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedBook.status].color}>
                {statusMap[selectedBook.status].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="连载状态">
              <Tag color={selectedBook.is_serial ? 'processing' : 'success'}>
                {selectedBook.is_serial ? '连载中' : '已完结'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{selectedBook.created_at}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
