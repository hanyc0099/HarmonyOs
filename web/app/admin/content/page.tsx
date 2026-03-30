'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, message, Tabs, Modal, Descriptions, Input, Select } from 'antd'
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

interface ReportItem {
  id: number
  reporter: { nickname: string; phone: string }
  target_type: string
  target_type_display: string
  target_id: number
  reason: string
  description: string
  status: string
  status_display: string
  created_at: string
  handled_at: string
}

const typeMap: Record<string, { color: string; text: string }> = {
  book: { color: 'blue', text: '书籍/章节' },
  note: { color: 'purple', text: '笔记/书评' },
  comment: { color: 'green', text: '评论' },
  user: { color: 'orange', text: '用户' },
}

export default function ContentAuditPage() {
  const [contents, setContents] = useState<ContentItem[]>([])
  const [reports, setReports] = useState<ReportItem[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('pending')
  const [mainTab, setMainTab] = useState('content')
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null)
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportRemark, setReportRemark] = useState('')

  const loadContents = async () => {
    setLoading(true)
    try {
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

  const loadReports = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const statusFilter = activeTab === 'all' ? '' : activeTab
      const API_BASE_URL = 'http://127.0.0.1:8000/api'
      const url = statusFilter 
        ? `${API_BASE_URL}/social/reports/admin/?status=${statusFilter}`
        : `${API_BASE_URL}/social/reports/admin/`
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      const contentType = res.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('返回格式错误')
      }
      const data = await res.json()
      if (data.code === 200) {
        setReports(data.data)
      } else {
        message.error(data.message || '获取举报列表失败')
      }
    } catch (error: any) {
      message.error(error.message || '获取举报列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (mainTab === 'content') {
      loadContents()
    } else {
      loadReports()
    }
  }, [activeTab, mainTab])

  const handleAudit = async (id: number, approved: boolean) => {
    try {
      if (!approved) {
        await contentApi.hideContent(selectedContent?.type || 'note', id, '审核不通过')
      }
      message.success(approved ? '已通过' : '已拒绝')
      loadContents()
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  const handleView = (content: ContentItem) => {
    setSelectedContent(content)
    setIsViewModalOpen(true)
  }

  const handleReportView = (report: ReportItem) => {
    setSelectedReport(report)
    setIsReportModalOpen(true)
  }

  const handleReport = async (reportId: number, action: 'process' | 'ignore') => {
    try {
      const token = localStorage.getItem('token')
      const API_BASE_URL = 'http://127.0.0.1:8000/api'
      const res = await fetch(`${API_BASE_URL}/social/reports/${reportId}/handle/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, remark: reportRemark })
      })
      const data = await res.json()
      if (data.code === 200) {
        message.success(action === 'process' ? '已处理该举报' : '已忽略该举报')
        setIsReportModalOpen(false)
        setReportRemark('')
        loadReports()
      } else {
        message.error(data.message || '操作失败')
      }
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  const filteredContents = contents.filter(item => 
    activeTab === 'all' ? true : item.status === activeTab
  )

  const contentColumns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        const { color, text } = typeMap[type] || { color: 'default', text: type }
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

  const reportColumns = [
    {
      title: '举报对象',
      dataIndex: 'target_type_display',
      key: 'target_type',
      render: (text: string, record: ReportItem) => (
        <Tag color={typeMap[record.target_type]?.color || 'default'}>{text}</Tag>
      )
    },
    { title: '举报原因', dataIndex: 'reason', key: 'reason' },
    { 
      title: '举报人', 
      dataIndex: 'reporter', 
      key: 'reporter',
      render: (reporter: { nickname: string; phone: string }) => reporter?.nickname || reporter?.phone || '未知'
    },
    { title: '提交时间', dataIndex: 'created_at', key: 'created_at' },
    {
      title: '状态',
      dataIndex: 'status_display',
      key: 'status',
      render: (text: string, record: ReportItem) => (
        <Tag color={record.status === 'pending' ? 'warning' : record.status === 'processed' ? 'success' : 'default'}>
          {text}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ReportItem) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleReportView(record)}>查看</Button>
          {record.status === 'pending' && (
            <>
              <Button type="text" icon={<CheckOutlined />} size="small" onClick={() => handleReport(record.id, 'process')}>处理</Button>
              <Button type="text" danger icon={<CloseOutlined />} size="small" onClick={() => handleReport(record.id, 'ignore')}>忽略</Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card title="内容审核与举报管理">
        <Tabs
          activeKey={mainTab}
          onChange={setMainTab}
          items={[
            { key: 'content', label: '内容审核' },
            { key: 'reports', label: '举报管理' },
          ]}
        />
        
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'pending', label: '待处理' },
            { key: 'processed', label: '已处理' },
            { key: 'all', label: '全部' },
          ]}
        />

        {mainTab === 'content' ? (
          <Table
            dataSource={filteredContents}
            columns={contentColumns}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        ) : (
          <Table
            dataSource={reports}
            columns={reportColumns}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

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
              <Tag color={typeMap[selectedContent.type]?.color}>
                {typeMap[selectedContent.type]?.text}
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

      <Modal
        title="举报详情"
        open={isReportModalOpen}
        onCancel={() => {
          setIsReportModalOpen(false)
          setReportRemark('')
        }}
        footer={
          selectedReport?.status === 'pending' ? [
            <Button key="ignore" onClick={() => handleReport(selectedReport.id, 'ignore')}>忽略</Button>,
            <Button key="process" type="primary" onClick={() => handleReport(selectedReport.id, 'process')}>处理</Button>,
          ] : [
            <Button key="close" onClick={() => setIsReportModalOpen(false)}>关闭</Button>
          ]
        }
      >
        {selectedReport && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="举报对象">
              <Tag color={typeMap[selectedReport.target_type]?.color}>
                {selectedReport.target_type_display}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="举报原因">{selectedReport.reason}</Descriptions.Item>
            <Descriptions.Item label="详细描述">{selectedReport.description || '无'}</Descriptions.Item>
            <Descriptions.Item label="举报人">{selectedReport.reporter?.nickname || selectedReport.reporter?.phone}</Descriptions.Item>
            <Descriptions.Item label="提交时间">{selectedReport.created_at}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={selectedReport.status === 'pending' ? 'warning' : selectedReport.status === 'processed' ? 'success' : 'default'}>
                {selectedReport.status_display}
              </Tag>
            </Descriptions.Item>
            {selectedReport.status === 'pending' && (
              <Descriptions.Item label="处理备注">
                <Input.TextArea 
                  value={reportRemark} 
                  onChange={(e) => setReportRemark(e.target.value)}
                  placeholder="请输入处理备注（可选）"
                  rows={3}
                />
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
