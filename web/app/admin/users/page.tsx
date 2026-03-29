'use client'

import { useState, useEffect } from 'react'
import { Card, Table, Button, Input, Tag, Space, message, Modal, Form, Select, Descriptions } from 'antd'
import { SearchOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons'
import { userApi } from '@/lib/api'

interface User {
  id: number
  nickname: string
  phone: string
  role: 'user' | 'author'
  status: 'normal' | 'warned' | 'muted' | 'banned'
  created_at: string
}

const statusMap: Record<string, { color: string; text: string }> = {
  normal: { color: 'success', text: '正常' },
  warned: { color: 'warning', text: '已警告' },
  muted: { color: 'orange', text: '已禁言' },
  banned: { color: 'error', text: '已封禁' },
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [isPunishModalOpen, setIsPunishModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [form] = Form.useForm()

  // 加载用户列表
  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await userApi.getUsers({ keyword: searchText })
      setUsers(res.data)
    } catch (error: any) {
      message.error(error.message || '获取用户列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [searchText])

  const handlePunish = (user: User) => {
    setSelectedUser(user)
    setIsPunishModalOpen(true)
  }

  const handleView = (user: User) => {
    setSelectedUser(user)
    setIsViewModalOpen(true)
  }

  const handleSubmitPunish = async () => {
    try {
      const values = await form.validateFields()
      if (!selectedUser) return
      
      await userApi.actionUser(selectedUser.id, values.action, values.reason)
      message.success('处理成功')
      setIsPunishModalOpen(false)
      form.resetFields()
      loadUsers() // 刷新列表
    } catch (error: any) {
      message.error(error.message || '处理失败')
    }
  }

  const columns = [
    { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'author' ? 'blue' : 'default'}>
          {role === 'author' ? '作家' : '普通用户'}
        </Tag>
      )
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
      title: '注册时间', 
      dataIndex: 'created_at', 
      key: 'created_at',
      render: (date: string) => date?.split('T')[0] || date
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: User) => (
        <Space size="small">
          <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleView(record)}>详情</Button>
          {record.status !== 'banned' && (
            <Button 
              type="text" 
              danger 
              icon={<StopOutlined />} 
              size="small"
              onClick={() => handlePunish(record)}
            >
              处理
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card title="用户管理">
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="搜索昵称/手机号"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
        </div>
        <Table
          dataSource={users}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 处理用户弹窗 */}
      <Modal
        title="处理用户"
        open={isPunishModalOpen}
        onOk={handleSubmitPunish}
        onCancel={() => setIsPunishModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <p>用户：{selectedUser?.nickname}</p>
        <Form form={form} layout="vertical">
          <Form.Item name="action" label="处理措施" rules={[{ required: true, message: '请选择处理措施' }]}>
            <Select placeholder="请选择处理措施" options={[
              { value: 'warn', label: '警告' },
              { value: 'mute', label: '禁言' },
              { value: 'ban', label: '封禁' },
            ]} />
          </Form.Item>
          <Form.Item name="reason" label="原因" rules={[{ required: true, message: '请输入处理原因' }]}>
            <Input.TextArea rows={3} placeholder="请输入处理原因" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 查看用户详情弹窗 */}
      <Modal
        title="用户详情"
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)}>关闭</Button>
        ]}
      >
        {selectedUser && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="昵称">{selectedUser.nickname}</Descriptions.Item>
            <Descriptions.Item label="手机号">{selectedUser.phone}</Descriptions.Item>
            <Descriptions.Item label="角色">
              <Tag color={selectedUser.role === 'author' ? 'blue' : 'default'}>
                {selectedUser.role === 'author' ? '作家' : '普通用户'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[selectedUser.status].color}>
                {statusMap[selectedUser.status].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="注册时间">
              {selectedUser.created_at?.split('T')[0] || selectedUser.created_at}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
