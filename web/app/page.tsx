import { redirect } from 'next/navigation'

export default function Home() {
  // 默认跳转到登录页
  redirect('/login')
}
