'use client'

import { useState, useEffect } from 'react'
import { Card, Form, Input, Button, Avatar, message, Descriptions } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { profileApi } from '@/lib/api'

interface UserInfo {
  id: number
  nickname: string
  phone: string
  email?: string
  role: string
  created_at: string
}

export default function AdminProfilePage() {
  const [form] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // 从localStorage获取用户信息
    const storedUserInfo = localStorage.getItem('userInfo')
    if (storedUserInfo) {
      const parsed = JSON.parse(storedUserInfo)
      setUserInfo(parsed)
      form.setFieldsValue({
        nickname: parsed.nickname,
        email: parsed.email || '',
        phone: parsed.phone,
      })
    }
  }, [form])

  const handleUpdateProfile = async (values: { nickname: string; email: string }) => {
    setLoading(true)
    try {
      // 调用后端API更新用户信息
      const res = await profileApi.updateProfile({
        nickname: values.nickname,
        email: values.email,
      })
      
      message.success(res.message || '个人信息更新成功')
      
      // 更新localStorage
      if (userInfo) {
        const updatedUser = { ...userInfo, ...values }
        localStorage.setItem('userInfo', JSON.stringify(updatedUser))
        setUserInfo(updatedUser)
      }
    } catch (error: any) {
      message.error(error.message || '更新失败')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (values: { oldPassword: string; newPassword: string; confirmPassword: string }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }
    
    setLoading(true)
    try {
      // 调用后端API修改密码
      const res = await profileApi.changePassword(values.oldPassword, values.newPassword)
      message.success(res.message || '密码修改成功')
      passwordForm.resetFields()
    } catch (error: any) {
      message.error(error.message || '密码修改失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>个人中心</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* 基本信息 */}
        <Card title="基本信息">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <Avatar size={80} icon={<UserOutlined />} />
            <h3 style={{ marginTop: 16, marginBottom: 8 }}>{userInfo?.nickname || '管理员'}</h3>
            <p style={{ color: '#999' }}>{userInfo?.role === 'admin' ? '管理员' : '用户'}</p>
          </div>
          
          {userInfo && (
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="用户ID">{userInfo.id}</Descriptions.Item>
              <Descriptions.Item label="手机号">{userInfo.phone}</Descriptions.Item>
              <Descriptions.Item label="注册时间">
                {userInfo.created_at?.split('T')[0] || userInfo.created_at}
              </Descriptions.Item>
            </Descriptions>
          )}
        </Card>

        {/* 修改信息 */}
        <Card title="修改信息">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleUpdateProfile}
          >
            <Form.Item
              name="nickname"
              label="昵称"
              rules={[{ required: true, message: '请输入昵称' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="请输入昵称" />
            </Form.Item>
            
            <Form.Item
              name="email"
              label="邮箱"
              rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
            >
              <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
            </Form.Item>
            
            <Form.Item
              name="phone"
              label="手机号"
            >
              <Input prefix={<PhoneOutlined />} disabled />
            </Form.Item>
            
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                保存修改
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* 修改密码 */}
        <Card title="修改密码" style={{ gridColumn: '1 / -1' }}>
          <Form
            form={passwordForm}
            layout="vertical"
            onFinish={handleChangePassword}
            style={{ maxWidth: 400 }}
          >
            <Form.Item
              name="oldPassword"
              label="当前密码"
              rules={[{ required: true, message: '请输入当前密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入当前密码" />
            </Form.Item>
            
            <Form.Item
              name="newPassword"
              label="新密码"
              rules={[{ required: true, message: '请输入新密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请输入新密码" />
            </Form.Item>
            
            <Form.Item
              name="confirmPassword"
              label="确认新密码"
              rules={[{ required: true, message: '请确认新密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="请确认新密码" />
            </Form.Item>
            
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading}>
                修改密码
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  )
}
