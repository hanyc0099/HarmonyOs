'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, message, Modal, Form, Input, Radio, Descriptions } from 'antd'
import { EyeOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { userApi } from '@/lib/api'

interface AuthorApply {
  id: number
  user: {
    id: number
    nickname: string
    phone: string
    avatar: string
  }
  intro: string
  status: 'pending' | 'approved' | 'rejected'
  remark: string
  created_at: string
  reviewed_at: string | null
  reviewed_by: number | null
}

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'warning', text: '待审核' },
  approved: { color: 'success', text: '已通过' },
  rejected: { color: 'error', text: '已拒绝' },
}

export default function AuthorAppliesPage() {
  const [applies, setApplies] = useState<AuthorApply[]>([])
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('pending')
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedApply, setSelectedApply] = useState<AuthorApply | null>(null)
  const [form] = Form.useForm()

  // 加载申请列表
  const loadApplies = async () => {
    setLoading(true)
    try {
      const res = await userApi.getAuthorApplies(statusFilter === 'all' ? undefined : statusFilter)
      setApplies(res.data)
    } catch (error: any) {
      message.error(error.message || '获取申请列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplies()
  }, [statusFilter])

  const handleAudit = (apply: AuthorApply) => {
    setSelectedApply(apply)
    setIsAuditModalOpen(true)
    form.resetFields()
  }

  const handleView = (apply: AuthorApply) => {
    setSelectedApply(apply)
    setIsViewModalOpen(true)
  }

  const handleSubmitAudit = async () => {
    try {
      const values = await form.validateFields()
      if (!selectedApply) return

      await userApi.auditAuthorApply(selectedApply.id, values.action, values.remark)
      message.success('审核成功')
      setIsAuditModalOpen(false)
      form.resetFields()
      loadApplies() // 刷新列表
    } catch (error: any) {
      message.error(error.message || '审核失败')
    }
  }

  const columns = [
    {
      title: '申请人',
      key: 'user',
      render: (_: unknown, record: AuthorApply) => (
        <Space>
          <span>{record.user.nickname || '未设置昵称'}</span>
          <Tag color="blue">{record.user.phone}</Tag>
        </Space>
      )
    },
    {
      title: '创作简介',
      dataIndex: 'intro',
      key: 'intro',
      ellipsis: true,
      width: 300,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const { color, text } = statusMap[status]
        return <Tag color={color}>{text}</Tag>
      }
    },
    {
      title: '申请时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => date?.split('T')[0] || date
    },
    {
      title: '审核时间',
      dataIndex: 'reviewed_at',
      key: 'reviewed_at',
      render: (date: string | null) => date ? date.split('T')[0] : '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: AuthorApply) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>
            详情
          </Button>
          {record.status === 'pending' && (
            <Button
              type="text"
              icon={<CheckOutlined />}
              size="small"
              style={{ color: '#52c41a' }}
              onClick={() => handleAudit(record)}
            >
              审核
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="作家认证审核"
        styles={{ bodyStyle: { paddingTop: 0 } }}
        extra={
          <Radio.Group
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            buttonStyle="solid"
          >
            <Radio.Button value="pending">待审核</Radio.Button>
            <Radio.Button value="approved">已通过</Radio.Button>
            <Radio.Button value="rejected">已拒绝</Radio.Button>
            <Radio.Button value="all">全部</Radio.Button>
          </Radio.Group>
        }
      >
        <Table
          dataSource={applies}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 审核弹窗 */}
      <Modal
        title="审核作家申请"
        open={isAuditModalOpen}
        onOk={handleSubmitAudit}
        onCancel={() => setIsAuditModalOpen(false)}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        {selectedApply && (
          <div style={{ marginBottom: 24 }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="申请人">
                {selectedApply.user.nickname || '未设置昵称'} ({selectedApply.user.phone})
              </Descriptions.Item>
              <Descriptions.Item label="创作简介">
                {selectedApply.intro || '无'}
              </Descriptions.Item>
              <Descriptions.Item label="申请时间">
                {selectedApply.created_at?.split('T')[0] || selectedApply.created_at}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
        <Form form={form} layout="vertical">
          <Form.Item
            name="action"
            label="审核结果"
            rules={[{ required: true, message: '请选择审核结果' }]}
          >
            <Radio.Group>
              <Radio value="approve">
                <Space>
                  <CheckOutlined style={{ color: '#52c41a' }} />
                  通过申请
                </Space>
              </Radio>
              <Radio value="reject">
                <Space>
                  <CloseOutlined style={{ color: '#ff4d4f' }} />
                  拒绝申请
                </Space>
              </Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name="remark"
            label="审核备注"
            rules={[{ required: true, message: '请输入审核备注' }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="请输入审核备注，拒绝时请说明原因"
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 查看详情弹窗 */}
      <Modal
        title="申请详情"
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        {selectedApply && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="申请人ID">
              {selectedApply.user.id}
            </Descriptions.Item>
            <Descriptions.Item label="昵称">
              {selectedApply.user.nickname || '未设置'}
            </Descriptions.Item>
            <Descriptions.Item label="手机号">
              {selectedApply.user.phone}
            </Descriptions.Item>
            <Descriptions.Item label="创作简介">
              {selectedApply.intro || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="申请状态">
              <Tag color={statusMap[selectedApply.status].color}>
                {statusMap[selectedApply.status].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="申请时间">
              {selectedApply.created_at?.split('T')[0] || selectedApply.created_at}
            </Descriptions.Item>
            {selectedApply.reviewed_at && (
              <Descriptions.Item label="审核时间">
                {selectedApply.reviewed_at?.split('T')[0] || selectedApply.reviewed_at}
              </Descriptions.Item>
            )}
            {selectedApply.remark && (
              <Descriptions.Item label="审核备注">
                {selectedApply.remark}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
