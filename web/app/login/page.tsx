'use client'

import { useState } from 'react'
import { Form, Input, Button, Card, Typography, Tabs, Radio, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'

const { Title, Text } = Typography

const API_BASE_URL = 'http://127.0.0.1:8000/api'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('login')
  const [registerLoading, setRegisterLoading] = useState(false)
  const [role, setRole] = useState('author')
  const router = useRouter()

  const onLogin = async (values: { phone: string; password: string }) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/users/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: values.phone,
          password: values.password,
        }),
      })

      const data = await response.json()

      if (data.code === 200) {
        message.success('登录成功')
        localStorage.setItem('token', data.data.token)
        localStorage.setItem('user', JSON.stringify(data.data.user))

        const userRole = data.data.user.role
        if (userRole === 'admin') {
          router.push('/admin/dashboard')
        } else if (userRole === 'author') {
          router.push('/author/dashboard')
        } else {
          message.error('您还没有管理权限')
        }
      } else {
        message.error(data.message || '登录失败')
      }
    } catch (error) {
      message.error('网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const onRegister = async (values: { phone: string; password: string; nickname: string }) => {
    setRegisterLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/users/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: values.phone,
          password: values.password,
          nickname: values.nickname,
          role: role,
        }),
      })

      const data = await response.json()

      if (data.code === 200) {
        message.success('注册成功，请登录')
        setActiveTab('login')
      } else {
        message.error(data.message || '注册失败')
      }
    } catch (error) {
      message.error('网络错误，请稍后重试')
    } finally {
      setRegisterLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64,
            height: 64,
            background: '#1890ff',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: 28,
            color: 'white',
            fontWeight: 'bold'
          }}>
            文
          </div>
          <Title level={3} style={{ margin: 0 }}>文阅管理平台</Title>
          <Text type="secondary">HarmonyOS 文学阅读社交平台</Text>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          items={[
            { key: 'login', label: '登录' },
            { key: 'register', label: '注册' }
          ]}
        />

        {activeTab === 'login' ? (
          <Form
            layout="vertical"
            onFinish={onLogin}
          >
            <Form.Item
              name="phone"
              label="手机号"
              rules={[{ required: true, message: '请输入手机号' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="请输入手机号"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请输入密码"
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
              >
                登 录
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <Form
            layout="vertical"
            onFinish={onRegister}
          >
            <Form.Item
              name="phone"
              label="手机号"
              rules={[{ required: true, message: '请输入手机号' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="请输入手机号"
              />
            </Form.Item>

            <Form.Item
              name="nickname"
              label="昵称"
              rules={[{ required: true, message: '请输入昵称' }]}
            >
              <Input
                placeholder="请输入昵称"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请输入密码（至少6位）"
              />
            </Form.Item>

            <Form.Item
              label="角色"
              required
            >
              <Radio.Group
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <Radio value="author">作家</Radio>
                <Radio value="admin">管理员</Radio>
              </Radio.Group>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={registerLoading}
                block
                size="large"
              >
                注 册
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  )
}
