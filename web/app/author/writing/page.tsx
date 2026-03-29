'use client'

import { useState, useEffect } from 'react'
import { Card, Select, Button, Input, Form, message, List, Modal, Space, Tag } from 'antd'
import { SaveOutlined, SendOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { authorBookApi } from '@/lib/api'

interface Book {
  id: number
  title: string
}

interface Chapter {
  id: number
  title: string
  order_num: number
  status: 'pending' | 'published'
  word_count: number
  created_at: string
}

interface Book {
  id: number
  title: string
  status: 'pending' | 'published' | 'offline'
}

export default function WritingPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null)
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null)
  const [content, setContent] = useState('')
  const [chapterTitle, setChapterTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newChapterTitle, setNewChapterTitle] = useState('')

  // 加载书籍列表
  const loadBooks = async () => {
    try {
      const res = await authorBookApi.getAuthorBooks()
      const bookList = res.data.map((book: any) => ({ id: book.id, title: book.title, status: book.status }))
      setBooks(bookList)
      if (res.data.length > 0 && !selectedBookId) {
        setSelectedBookId(res.data[0].id)
        setSelectedBook(bookList[0])
      }
    } catch (error: any) {
      message.error(error.message || '获取书籍列表失败')
    }
  }

  // 加载章节列表
  const loadChapters = async (bookId: number) => {
    try {
      const res = await authorBookApi.getChapters(bookId)
      setChapters(res.data)
    } catch (error: any) {
      message.error(error.message || '获取章节列表失败')
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  useEffect(() => {
    if (selectedBookId) {
      loadChapters(selectedBookId)
      const book = books.find(b => b.id === selectedBookId)
      setSelectedBook(book || null)
    }
  }, [selectedBookId, books])

  const handleSave = async () => {
    if (!selectedBookId) {
      message.error('请先选择作品')
      return
    }
    
    setLoading(true)
    try {
      if (currentChapter) {
        // 更新现有章节
        await authorBookApi.updateChapter(selectedBookId, currentChapter.id, {
          title: chapterTitle,
          content: content,
        })
        message.success('保存成功')
      } else {
        // 创建新章节
        const res = await authorBookApi.createChapter(selectedBookId, {
          title: chapterTitle || '未命名章节',
          content: content,
        })
        message.success('创建成功')
        setCurrentChapter(res.data)
        loadChapters(selectedBookId)
      }
    } catch (error: any) {
      message.error(error.message || '保存失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePublish = async () => {
    if (!selectedBookId || !currentChapter) {
      message.error('请先选择章节')
      return
    }
    
    setLoading(true)
    try {
      await authorBookApi.updateChapter(selectedBookId, currentChapter.id, {
        title: chapterTitle,
        content: content,
      })
      message.success('发布成功')
      loadChapters(selectedBookId)
    } catch (error: any) {
      message.error(error.message || '发布失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectChapter = (chapter: Chapter) => {
    setCurrentChapter(chapter)
    setChapterTitle(chapter.title)
    // 加载章节内容
    if (selectedBookId) {
      authorBookApi.getChapterDetail(selectedBookId, chapter.id)
        .then(res => {
          setContent(res.data.content || '')
        })
        .catch(() => {
          message.error('加载章节内容失败')
        })
    }
  }

  const handleCreateChapter = async () => {
    if (!selectedBookId) {
      message.error('请先选择作品')
      return
    }
    if (!newChapterTitle.trim()) {
      message.error('请输入章节标题')
      return
    }
    
    try {
      const res = await authorBookApi.createChapter(selectedBookId, {
        title: newChapterTitle,
        content: '',
      })
      message.success('章节创建成功')
      setIsCreateModalOpen(false)
      setNewChapterTitle('')
      loadChapters(selectedBookId)
      // 自动选中新创建的章节
      setCurrentChapter(res.data)
      setChapterTitle(res.data.title)
      setContent('')
    } catch (error: any) {
      message.error(error.message || '创建失败')
    }
  }

  const handleDeleteChapter = (chapterId: number) => {
    if (!selectedBookId) return
    
    Modal.confirm({
      title: '删除章节',
      content: '确定要删除这个章节吗？此操作不可恢复。',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await authorBookApi.deleteChapter(selectedBookId, chapterId)
          message.success('删除成功')
          loadChapters(selectedBookId)
          if (currentChapter?.id === chapterId) {
            setCurrentChapter(null)
            setChapterTitle('')
            setContent('')
          }
        } catch (error: any) {
          message.error(error.message || '删除失败')
        }
      },
    })
  }

  const wordCount = content.length

  return (
    <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 140px)' }}>
      {/* 左侧章节列表 */}
      <Card title="章节列表" style={{ width: 280, flexShrink: 0 }}>
        <Select
          style={{ width: '100%', marginBottom: 16 }}
          placeholder="选择作品"
          value={selectedBookId}
          onChange={setSelectedBookId}
          options={books.map(book => ({ value: book.id, label: book.title }))}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          style={{ marginBottom: 16 }}
          onClick={() => setIsCreateModalOpen(true)}
          disabled={!selectedBookId}
        >
          新建章节
        </Button>
        <List
          dataSource={chapters}
          renderItem={(chapter) => (
            <List.Item
              style={{
                cursor: 'pointer',
                background: currentChapter?.id === chapter.id ? '#f0f0f0' : 'transparent',
                padding: '8px 12px',
                borderRadius: 4,
              }}
              onClick={() => handleSelectChapter(chapter)}
              actions={[
                <Button
                  key="delete"
                  type="text"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteChapter(chapter.id)
                  }}
                />,
              ]}
            >
              <div>
                <div style={{ fontWeight: currentChapter?.id === chapter.id ? 'bold' : 'normal' }}>
                  {chapter.title}
                </div>
                <div style={{ fontSize: 12, color: '#999' }}>
                  {/* 章节状态由书籍状态决定 */}
                  <Tag size="small" color={selectedBook?.status === 'published' ? 'success' : 'warning'}>
                    {selectedBook?.status === 'published' ? '已发布' : '待发布'}
                  </Tag>
                  {chapter.word_count}字
                </div>
              </div>
            </List.Item>
          )}
        />
      </Card>

      {/* 右侧编辑区 */}
      <Card
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Input
              placeholder="章节标题"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              style={{ width: 300, marginRight: 16 }}
              bordered={false}
              style={{ fontSize: 18, fontWeight: 'bold' }}
            />
            <Space>
              <span style={{ color: '#999' }}>字数：{wordCount}</span>
              <Button icon={<SaveOutlined />} onClick={handleSave} loading={loading}>
                保存草稿
              </Button>
              <Button type="primary" icon={<SendOutlined />} onClick={handlePublish} loading={loading}>
                发布章节
              </Button>
            </Space>
          </div>
        }
        style={{ flex: 1 }}
        bodyStyle={{ padding: 0, height: 'calc(100% - 57px)' }}
      >
        <Input.TextArea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={selectedBookId ? '开始创作...' : '请先选择作品'}
          disabled={!selectedBookId}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            resize: 'none',
            fontSize: 16,
            lineHeight: 1.8,
            padding: 24,
          }}
        />
      </Card>

      {/* 新建章节弹窗 */}
      <Modal
        title="新建章节"
        open={isCreateModalOpen}
        onOk={handleCreateChapter}
        onCancel={() => {
          setIsCreateModalOpen(false)
          setNewChapterTitle('')
        }}
        okText="确定"
        cancelText="取消"
      >
        <Input
          placeholder="请输入章节标题"
          value={newChapterTitle}
          onChange={(e) => setNewChapterTitle(e.target.value)}
          onPressEnter={handleCreateChapter}
        />
      </Modal>
    </div>
  )
}
