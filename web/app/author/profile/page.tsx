'use client'

import { useState, useEffect } from 'react'
import { Card, Button, Descriptions, Tag, message, Modal, Form, Input } from 'antd'
import { EditOutlined, LockOutlined } from '@ant-design/icons'
import { profileApi } from '@/lib/api'

interface UserProfile {
  id: number
  phone: string
  nickname: string
  avatar: string
  role: string
  status: string
  created_at: string
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [editForm] = Form.useForm()
  const [passwordForm] = Form.useForm()

  // 加载用户信息
  const loadProfile = async () => {
    setLoading(true)
    try {
      const res = await profileApi.getProfile()
      setProfile(res.data)
      editForm.setFieldsValue(res.data)
    } catch (error: any) {
      message.error(error.message || '获取用户信息失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  // 更新个人信息
  const handleUpdateProfile = async (values: { nickname: string }) => {
    try {
      await profileApi.updateProfile(values)
      message.success('更新成功')
      setIsEditModalOpen(false)
      loadProfile()
    } catch (error: any) {
      message.error(error.message || '更新失败')
    }
  }

  // 修改密码
  const handleChangePassword = async (values: { old_password: string; new_password: string }) => {
    try {
      await profileApi.changePassword(values.old_password, values.new_password)
      message.success('密码修改成功')
      setIsPasswordModalOpen(false)
      passwordForm.resetFields()
    } catch (error: any) {
      message.error(error.message || '密码修改失败')
    }
  }

  if (!profile) {
    return <Card loading={loading}>加载中...</Card>
  }

  return (
    <div>
      <Card
        title="个人中心"
        extra={
          <Button icon={<EditOutlined />} onClick={() => setIsEditModalOpen(true)}>
            编辑资料
          </Button>
        }
      >
        <Descriptions column={1} bordered>
          <Descriptions.Item label="用户ID">{profile.id}</Descriptions.Item>
          <Descriptions.Item label="手机号">{profile.phone}</Descriptions.Item>
          <Descriptions.Item label="昵称">{profile.nickname || '未设置'}</Descriptions.Item>
          <Descriptions.Item label="角色">
            <Tag color="gold">认证作家</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="账号状态">
            <Tag color="success">正常</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="注册时间">
            {profile.created_at?.split('T')[0] || profile.created_at}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="账号安全" style={{ marginTop: 24 }}>
        <Button icon={<LockOutlined />} onClick={() => setIsPasswordModalOpen(true)}>
          修改密码
        </Button>
      </Card>

      {/* 编辑资料弹窗 */}
      <Modal
        title="编辑资料"
        open={isEditModalOpen}
        onOk={() => editForm.submit()}
        onCancel={() => {
          setIsEditModalOpen(false)
          editForm.resetFields()
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateProfile}>
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[{ required: true, message: '请输入昵称' }]}
          >
            <Input placeholder="请输入昵称" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 修改密码弹窗 */}
      <Modal
        title="修改密码"
        open={isPasswordModalOpen}
        onOk={() => passwordForm.submit()}
        onCancel={() => {
          setIsPasswordModalOpen(false)
          passwordForm.resetFields()
        }}
        okText="确认修改"
        cancelText="取消"
      >
        <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="old_password"
            label="原密码"
            rules={[{ required: true, message: '请输入原密码' }]}
          >
            <Input.Password placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="新密码"
            rules={[{ required: true, message: '请输入新密码' }]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label="确认新密码"
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
