'use client'

import { useState } from 'react'
import { Card, Table, Button, Tag, Space, Modal, Form, Input, DatePicker, message, Descriptions } from 'antd'
import { PlusOutlined, EditOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'

interface Activity {
  id: number
  title: string
  type: string
  startDate: string
  endDate: string
  participants: number
  description?: string
  status: 'ongoing' | 'ended'
}

const mockActivities: Activity[] = [
  { id: 1, title: '春日读书打卡挑战', type: '打卡', startDate: '2024-05-01', endDate: '2024-05-31', participants: 1234, description: '每日阅读打卡活动', status: 'ongoing' },
  { id: 2, title: '科幻小说共读活动', type: '共读', startDate: '2024-04-15', endDate: '2024-05-15', participants: 567, description: '一起读科幻小说', status: 'ongoing' },
  { id: 3, title: '世界读书日特别活动', type: '签到', startDate: '2024-04-23', endDate: '2024-04-23', participants: 3456, description: '读书日签到活动', status: 'ended' },
]

const statusMap: Record<string, { color: string; text: string }> = {
  ongoing: { color: 'success', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>(mockActivities)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [createForm] = Form.useForm()
  const [editForm] = Form.useForm()

  const handleCreate = (values: { title: string; type: string; description: string; participants: number; dateRange: [Dayjs, Dayjs] }) => {
    const newActivity: Activity = {
      id: activities.length + 1,
      title: values.title,
      type: values.type,
      description: values.description,
      participants: values.participants || 0,
      startDate: values.dateRange[0].format('YYYY-MM-DD'),
      endDate: values.dateRange[1].format('YYYY-MM-DD'),
      status: 'ongoing',
    }
    setActivities([...activities, newActivity])
    setIsCreateModalOpen(false)
    createForm.resetFields()
    message.success('活动创建成功')
  }

  const handleEdit = (values: { title: string; type: string; description: string; participants: number; dateRange: [Dayjs, Dayjs] }) => {
    if (!selectedActivity) return
    
    setActivities(activities.map(activity => 
      activity.id === selectedActivity.id 
        ? {
            ...activity,
            title: values.title,
            type: values.type,
            description: values.description,
            participants: values.participants,
            startDate: values.dateRange[0].format('YYYY-MM-DD'),
            endDate: values.dateRange[1].format('YYYY-MM-DD'),
          }
        : activity
    ))
    setIsEditModalOpen(false)
    editForm.resetFields()
    message.success('活动更新成功')
  }

  const handleStop = (activity: Activity) => {
    Modal.confirm({
      title: '停止活动',
      content: `确定要停止活动 "${activity.title}" 吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        setActivities(activities.map(a => 
          a.id === activity.id ? { ...a, status: 'ended' as const } : a
        ))
        message.success('活动已停止')
      },
    })
  }

  const handleView = (activity: Activity) => {
    setSelectedActivity(activity)
    setIsViewModalOpen(true)
  }

  const handleEditClick = (activity: Activity) => {
    setSelectedActivity(activity)
    editForm.setFieldsValue({
      title: activity.title,
      type: activity.type,
      description: activity.description,
      participants: activity.participants,
      dateRange: [dayjs(activity.startDate), dayjs(activity.endDate)],
    })
    setIsEditModalOpen(true)
  }

  const columns = [
    { title: '活动名称', dataIndex: 'title', key: 'title' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '开始时间', dataIndex: 'startDate', key: 'startDate' },
    { title: '结束时间', dataIndex: 'endDate', key: 'endDate' },
    { title: '参与人数', dataIndex: 'participants', key: 'participants' },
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
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Activity) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>查看</Button>
          {record.status === 'ongoing' && (
            <>
              <Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleEditClick(record)}>编辑</Button>
              <Button type="text" danger icon={<StopOutlined />} size="small" onClick={() => handleStop(record)}>停止</Button>
            </>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="活动管理"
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
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 创建活动弹窗 */}
      <Modal
        title="创建活动"
        open={isCreateModalOpen}
        onOk={() => createForm.submit()}
        onCancel={() => setIsCreateModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="title" label="活动名称" rules={[{ required: true, message: '请输入活动名称' }]}>
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          <Form.Item name="type" label="活动类型" rules={[{ required: true, message: '请输入活动类型' }]}>
            <Input placeholder="如：打卡、共读、签到" />
          </Form.Item>
          <Form.Item name="participants" label="参与人数">
            <Input type="number" placeholder="请输入参与人数" />
          </Form.Item>
          <Form.Item name="description" label="活动描述">
            <Input.TextArea rows={3} placeholder="请输入活动描述" />
          </Form.Item>
          <Form.Item name="dateRange" label="活动时间" rules={[{ required: true, message: '请选择活动时间' }]}>
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑活动弹窗 */}
      <Modal
        title="编辑活动"
        open={isEditModalOpen}
        onOk={() => editForm.submit()}
        onCancel={() => setIsEditModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Form.Item name="title" label="活动名称" rules={[{ required: true, message: '请输入活动名称' }]}>
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          <Form.Item name="type" label="活动类型" rules={[{ required: true, message: '请输入活动类型' }]}>
            <Input placeholder="如：打卡、共读、签到" />
          </Form.Item>
          <Form.Item name="participants" label="参与人数">
            <Input type="number" placeholder="请输入参与人数" />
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
            <Descriptions.Item label="活动类型">{selectedActivity.type}</Descriptions.Item>
            <Descriptions.Item label="活动描述">{selectedActivity.description || '无'}</Descriptions.Item>
            <Descriptions.Item label="参与人数">{selectedActivity.participants}</Descriptions.Item>
            <Descriptions.Item label="开始时间">{selectedActivity.startDate}</Descriptions.Item>
            <Descriptions.Item label="结束时间">{selectedActivity.endDate}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedActivity.status].color}>
                {statusMap[selectedActivity.status].text}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
