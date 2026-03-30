'use client'

import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useRouter } from 'next/navigation'

const { Title, Text } = Typography

const API_BASE_URL = 'http://127.0.0.1:8000/api'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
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
          setLoading(false)
        }
      } else {
        message.error(data.message || '登录失败')
        setLoading(false)
      }
    } catch (error) {
      message.error('网络错误，请稍后重试')
      setLoading(false)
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

        <Title level={5} style={{ textAlign: 'center', marginBottom: 24 }}>账号登录</Title>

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

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            作家和管理员请使用分配的账号登录
          </Text>
        </div>
      </Card>
    </div>
  )
}
