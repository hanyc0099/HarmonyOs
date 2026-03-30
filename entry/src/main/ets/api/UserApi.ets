import { httpClient, ApiResponse } from './HttpClient'

export interface User {
  id: number
  phone: string
  nickname: string
  avatar: string
  role: string
  status: string
  is_private: boolean
  created_at: string
}

export interface LoginData {
  user: User
  token: string
  refresh: string
}

export interface UserStats {
  reading: number
  finished: number
  friends: number
  notes: number
}

export interface UploadAvatarResult {
  avatar: string
}

export interface Conversation {
  id: number
  avatar: string
  nickname: string
  lastMsg: string
  time: string
  unread: number
  isCheckin: boolean
}

export interface Message {
  id: number
  sender: User
  receiver: User
  content: string
  msg_type: string
  is_read: boolean
  created_at: string
}

export interface Notification {
  id: number
  type: string
  title: string
  content: string
  is_read: boolean
  created_at: string
  target_type?: string
  target_id?: number
}

interface RegisterParams {
  phone: string
  password: string
  nickname: string
}

interface LoginParams {
  phone: string
  password: string
}

interface SendMessageParams {
  receiver_id: number
  content: string
  msg_type: string
}

class UserApi {
  async register(phone: string, password: string, nickname: string): Promise<ApiResponse<LoginData>> {
    const params: RegisterParams = {
      phone: phone,
      password: password,
      nickname: nickname
    }
    return httpClient.post<LoginData>('/users/register/', params, undefined)
  }

  async login(phone: string, password: string): Promise<ApiResponse<LoginData>> {
    const params: LoginParams = {
      phone: phone,
      password: password
    }
    const res = await httpClient.post<LoginData>('/users/login/', params, undefined)
    if (res.code === 200 && res.data && res.data.token) {
      httpClient.setToken(res.data.token)
    }
    return res
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return httpClient.get<User>('/users/profile/', undefined, undefined)
  }

  async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
    return httpClient.put<User>('/users/profile/', data, undefined)
  }

  async getStats(): Promise<ApiResponse<UserStats>> {
    return httpClient.get<UserStats>('/users/stats/', undefined, undefined)
  }

  async getConversations(): Promise<ApiResponse<Conversation[]>> {
    return httpClient.get<Conversation[]>('/users/conversations/', undefined, undefined)
  }

  async getMessages(userId: number): Promise<ApiResponse<Message[]>> {
    return httpClient.get<Message[]>(`/users/messages/${userId}/`, undefined, undefined)
  }

  async sendMessage(receiverId: number, content: string, msgType: string): Promise<ApiResponse<Message>> {
    const params: SendMessageParams = {
      receiver_id: receiverId,
      content: content,
      msg_type: msgType
    }
    return httpClient.post<Message>('/users/send-message/', params, undefined)
  }

  async getNotifications(): Promise<ApiResponse<Notification[]>> {
    return httpClient.get<Notification[]>('/users/notifications/', undefined, undefined)
  }

  async markNotificationRead(id: number): Promise<ApiResponse<null>> {
    return httpClient.post<null>(`/users/notifications/${id}/read/`, undefined, undefined)
  }

  async markAllNotificationsRead(): Promise<ApiResponse<null>> {
    return httpClient.post<null>('/users/notifications/read-all/', undefined, undefined)
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<ApiResponse<null>> {
    interface ChangePasswordParams {
      old_password: string
      new_password: string
    }
    const params: ChangePasswordParams = {
      old_password: oldPassword,
      new_password: newPassword
    }
    console.log('UserApi.changePassword - params:', JSON.stringify(params))
    return httpClient.post<null>('/users/change-password/', params, undefined)
  }

  async sendCode(phone: string, type: string): Promise<ApiResponse<null>> {
    interface SendCodeParams {
      phone: string
      type: string
    }
    const params: SendCodeParams = {
      phone: phone,
      type: type
    }
    return httpClient.post<null>('/users/send-code/', params, undefined)
  }

  async verifyCode(phone: string, code: string): Promise<ApiResponse<null>> {
    interface VerifyCodeParams {
      phone: string
      code: string
    }
    const params: VerifyCodeParams = {
      phone: phone,
      code: code
    }
    return httpClient.post<null>('/users/verify-code/', params, undefined)
  }

  async resetPassword(phone: string, code: string, newPassword: string): Promise<ApiResponse<null>> {
    interface ResetPasswordParams {
      phone: string
      code: string
      new_password: string
    }
    const params: ResetPasswordParams = {
      phone: phone,
      code: code,
      new_password: newPassword
    }
    return httpClient.post<null>('/users/reset-password/', params, undefined)
  }

  async getWeeklyReport(): Promise<ApiResponse<WeeklyReportData>> {
    return httpClient.get<WeeklyReportData>('/users/weekly-report/', undefined, undefined)
  }

  async getReadingFriends(): Promise<ApiResponse<ReadingFriend[]>> {
    return httpClient.get<ReadingFriend[]>('/users/reading-friends/', undefined, undefined)
  }

  async uploadAvatar(fileUri: string): Promise<ApiResponse<UploadAvatarResult>> {
    return httpClient.uploadFile<UploadAvatarResult>('/users/upload-avatar/', fileUri, 'avatar')
  }

  async searchUsers(keyword: string): Promise<ApiResponse<UserSearchResult[]>> {
    return httpClient.get<UserSearchResult[]>(`/users/search/?keyword=${encodeURIComponent(keyword)}`, undefined, undefined)
  }

  async toggleFollow(userId: number): Promise<ApiResponse<null>> {
    interface FollowParams {
      followee_id: number
    }
    const data: FollowParams = { followee_id: userId }
    return httpClient.post<null>('/users/follows/', data, undefined)
  }

  async getFollows(): Promise<ApiResponse<UserSearchResult[]>> {
    return httpClient.get<UserSearchResult[]>('/users/follows/', undefined, undefined)
  }

  async applyAuthor(intro: string): Promise<ApiResponse<null>> {
    interface ApplyParams {
      intro: string
    }
    const params: ApplyParams = { intro: intro }
    return httpClient.post<null>('/users/author-apply/', params, undefined)
  }

  async getAuthorApplyStatus(): Promise<ApiResponse<AuthorApplyStatus>> {
    return httpClient.get<AuthorApplyStatus>('/users/author-apply/status/', undefined, undefined)
  }

  logout(): void {
    httpClient.clearToken()
  }
}

export interface WeeklyReportData {
  week_data: DayData[]
  total_minutes: number
  reading_days: number
  preferences: string[]
}

export interface DayData {
  day: string
  minutes: number
}

export interface ReadingFriend {
  id: number
  name: string
  book: string
  avatar: string
}

export interface UserSearchResult {
  id: number
  nickname: string
  avatar: string
  is_following: boolean
}

export interface AuthorApplyStatus {
  is_author: boolean
  status: string | null
  message: string
  intro?: string
  remark?: string
  created_at?: string
  reviewed_at?: string | null
}

export const userApi = new UserApi()
