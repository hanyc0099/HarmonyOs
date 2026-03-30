'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Space, Modal, Form, Input, DatePicker, message, Descriptions, Select } from 'antd'
import { PlusOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { activityApi } from '@/lib/api'

interface Activity {
  id: number
  title: string
  type: string
  description: string
  start_time: string
  end_time: string
  status: string
  created_at: string
}

const typeMap: Record<string, { color: string; text: string }> = {
  checkin: { color: 'blue', text: '打卡' },
  coread: { color: 'green', text: '共读' },
  signin: { color: 'orange', text: '签到' },
}

const statusMap: Record<string, { color: string; text: string }> = {
  active: { color: 'success', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  cancelled: { color: 'error', text: '已取消' },
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [createForm] = Form.useForm()

  const loadActivities = async () => {
    setLoading(true)
    try {
      const res = await activityApi.getActivities()
      setActivities(res.data || [])
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '获取活动列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadActivities()
  }, [])

  const handleCreate = async (values: { title: string; type: string; description: string; dateRange: [Dayjs, Dayjs] }) => {
    try {
      await activityApi.createActivity({
        title: values.title,
        description: values.description || '',
        type: values.type,
        start_time: values.dateRange[0].format('YYYY-MM-DD HH:mm:ss'),
        end_time: values.dateRange[1].format('YYYY-MM-DD HH:mm:ss'),
      })
      message.success('活动创建成功，已通知所有用户')
      setIsCreateModalOpen(false)
      createForm.resetFields()
      loadActivities()
    } catch (error: unknown) {
      const err = error as Error
      message.error(err.message || '创建失败')
    }
  }

  const handleStop = async (activity: Activity) => {
    Modal.confirm({
      title: '停止活动',
      content: `确定要停止活动 "${activity.title}" 吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await activityApi.updateActivity(activity.id, {
            title: activity.title,
            description: activity.description,
            start_time: activity.start_time,
            end_time: activity.end_time,
          })
          message.success('活动已停止')
          loadActivities()
        } catch (error: unknown) {
          const err = error as Error
          message.error(err.message || '操作失败')
        }
      },
    })
  }

  const handleView = (activity: Activity) => {
    setSelectedActivity(activity)
    setIsViewModalOpen(true)
  }

  const columns = [
    { title: '活动名称', dataIndex: 'title', key: 'title' },
    { 
      title: '类型', 
      dataIndex: 'type', 
      key: 'type',
      render: (type: string) => {
        const { color, text } = typeMap[type] || { color: 'default', text: type }
        return <Tag color={color}>{text}</Tag>
      }
    },
    { 
      title: '开始时间', 
      dataIndex: 'start_time', 
      key: 'start_time',
      render: (time: string) => time ? time.split('T')[0] : '-'
    },
    { 
      title: '结束时间', 
      dataIndex: 'end_time', 
      key: 'end_time',
      render: (time: string) => time ? time.split('T')[0] : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const { color, text } = statusMap[status] || { color: 'default', text: status }
        return <Tag color={color}>{text}</Tag>
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Activity) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>查看</Button>
          {record.status === 'active' && (
            <Button type="text" danger icon={<StopOutlined />} size="small" onClick={() => handleStop(record)}>停止</Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="活动管理"
        styles={{ bodyStyle: { paddingTop: 0 } }}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalOpen(true)}>
            创建活动
          </Button>
        }
      >
        <Table
          dataSource={activities}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 创建活动弹窗 */}
      <Modal
        title="创建活动"
        open={isCreateModalOpen}
        onOk={() => createForm.submit()}
        onCancel={() => setIsCreateModalOpen(false)}
        okText="创建"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="title" label="活动名称" rules={[{ required: true, message: '请输入活动名称' }]}>
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          <Form.Item name="type" label="活动类型" rules={[{ required: true, message: '请选择活动类型' }]} initialValue="checkin">
            <Select placeholder="请选择活动类型">
              <Select.Option value="checkin">打卡</Select.Option>
              <Select.Option value="coread">共读</Select.Option>
              <Select.Option value="signin">签到</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="活动描述">
            <Input.TextArea rows={3} placeholder="请输入活动描述" />
          </Form.Item>
          <Form.Item name="dateRange" label="活动时间" rules={[{ required: true, message: '请选择活动时间' }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 查看活动详情弹窗 */}
      <Modal
        title="活动详情"
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>关闭</Button>
        ]}
      >
        {selectedActivity && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="活动名称">{selectedActivity.title}</Descriptions.Item>
            <Descriptions.Item label="活动类型">
              <Tag color={typeMap[selectedActivity.type]?.color || 'default'}>
                {typeMap[selectedActivity.type]?.text || selectedActivity.type}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="活动描述">{selectedActivity.description || '无'}</Descriptions.Item>
            <Descriptions.Item label="开始时间">{selectedActivity.start_time?.split('T')[0]}</Descriptions.Item>
            <Descriptions.Item label="结束时间">{selectedActivity.end_time?.split('T')[0]}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedActivity.status]?.color || 'default'}>
                {statusMap[selectedActivity.status]?.text || selectedActivity.status}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
