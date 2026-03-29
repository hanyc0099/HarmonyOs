'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, message, Tabs, Modal, Descriptions } from 'antd'
import { CheckOutlined, CloseOutlined, EyeOutlined } from '@ant-design/icons'
import { contentApi } from '@/lib/api'

interface ContentItem {
  id: number
  title: string
  author: string
  type: 'book' | 'note' | 'comment'
  content?: string
  reason: string
  time: string
  status: 'pending' | 'processed'
}

const typeMap: Record<string, { color: string; text: string }> = {
  book: { color: 'blue', text: '书籍/章节' },
  note: { color: 'purple', text: '笔记/书评' },
  comment: { color: 'green', text: '评论' },
}

export default function ContentAuditPage() {
  const [contents, setContents] = useState<ContentItem[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('pending')
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null)

  // 加载内容列表
  const loadContents = async () => {
    setLoading(true)
    try {
      // 根据当前tab获取不同类型内容
      const type = activeTab === 'all' ? 'note' : activeTab as 'note' | 'comment'
      const res = await contentApi.getContents(type)
      setContents(res.data.map((item: any) => ({
        ...item,
        time: item.created_at || item.time,
      })))
    } catch (error: any) {
      message.error(error.message || '获取内容列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContents()
  }, [activeTab])

  const handleAudit = async (id: number, approved: boolean) => {
    try {
      // 调用隐藏内容API来拒绝，或者通过其他方式处理
      if (!approved) {
        await contentApi.hideContent(selectedContent?.type || 'note', id, '审核不通过')
      }
      message.success(approved ? '已通过' : '已拒绝')
      loadContents() // 刷新列表
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  const handleView = (content: ContentItem) => {
    setSelectedContent(content)
    setIsViewModalOpen(true)
  }

  const filteredContents = contents.filter(item => 
    activeTab === 'all' ? true : item.status === activeTab
  )

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const { color, text } = typeMap[type]
        return <Tag color={color}>{text}</Tag>
      }
    },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '提交人', dataIndex: 'author', key: 'author' },
    { title: '审核原因', dataIndex: 'reason', key: 'reason' },
    { title: '时间', dataIndex: 'time', key: 'time' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'pending' ? 'warning' : 'success'}>
          {status === 'pending' ? '待处理' : '已处理'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ContentItem) => (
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
      <Card title="内容审核">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'pending', label: '待处理' },
            { key: 'processed', label: '已处理' },
            { key: 'all', label: '全部' },
          ]}
        />
        <Table
          dataSource={filteredContents}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 查看内容详情弹窗 */}
      <Modal
        title="内容详情"
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>关闭</Button>
        ]}
      >
        {selectedContent && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="类型">
              <Tag color={typeMap[selectedContent.type].color}>
                {typeMap[selectedContent.type].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="标题">{selectedContent.title}</Descriptions.Item>
            <Descriptions.Item label="提交人">{selectedContent.author}</Descriptions.Item>
            <Descriptions.Item label="内容">
              <div style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto' }}>
                {selectedContent.content || '无内容'}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="审核原因">{selectedContent.reason}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{selectedContent.time}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={selectedContent.status === 'pending' ? 'warning' : 'success'}>
                {selectedContent.status === 'pending' ? '待处理' : '已处理'}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
