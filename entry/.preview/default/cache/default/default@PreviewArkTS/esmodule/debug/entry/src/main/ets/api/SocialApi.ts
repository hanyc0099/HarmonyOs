import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
import type { ApiResponse } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
export interface NoteUser {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface Note {
    id: number;
    user: NoteUser;
    book_id: number | null;
    book_title: string | null;
    content: string;
    type: string;
    like_count: number;
    comment_count: number;
    is_liked: boolean;
    created_at: string;
}
export interface CommentUser {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface Comment {
    id: number;
    user: CommentUser;
    content: string;
    like_count: number;
    created_at: string;
}
export interface GroupCreator {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface BookGroup {
    id: number;
    name: string;
    description: string;
    creator: GroupCreator;
    book_id: number | null;
    book_title: string | null;
    member_count: number;
    is_member: boolean;
    created_at: string;
}
export interface MemberUser {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface GroupMember {
    id: number;
    user: MemberUser;
    role: string;
    joined_at: string;
}
export interface Report {
    id: number;
    target_type: string;
    target_id: number;
    reason: string;
    description: string;
    status: string;
    created_at: string;
}
interface GetNotesParams {
    type: string;
}
interface CreateNoteParams {
    content: string;
    type: string;
    book_id?: number;
}
interface GetCommentsParams {
    target_type: string;
    target_id: number;
}
interface CreateCommentParams {
    target_type: string;
    target_id: number;
    content: string;
    parent_id?: number;
}
interface CreateGroupParams {
    name: string;
    description?: string;
    book_id?: number;
}
interface ReportParams {
    target_type: string;
    target_id: number;
    reason: string;
    description?: string;
}
class SocialApi {
    async getNotes(type: string, bookId?: number): Promise<ApiResponse<Note[]>> {
        let url = '/social/notes/?type=' + type;
        if (bookId !== undefined) {
            url += '&book_id=' + bookId;
        }
        return httpClient.get<Note[]>(url, undefined, undefined);
    }
    // 获取书籍的书评
    async getBookReviews(bookId: number): Promise<ApiResponse<Note[]>> {
        return this.getNotes('review', bookId);
    }
    // 发布书评
    async createReview(content: string, bookId: number): Promise<ApiResponse<Note>> {
        return this.createNote(content, 'review', bookId);
    }
    async createNote(content: string, type: string, bookId: number | undefined): Promise<ApiResponse<Note>> {
        const params: CreateNoteParams = {
            content: content,
            type: type,
            book_id: bookId
        };
        return httpClient.post<Note>('/social/notes/', params, undefined);
    }
    async getNoteDetail(noteId: number): Promise<ApiResponse<Note>> {
        return httpClient.get<Note>(`/social/notes/${noteId}/`, undefined, undefined);
    }
    async deleteNote(noteId: number): Promise<ApiResponse<null>> {
        return httpClient.delete<null>(`/social/notes/${noteId}/`, undefined);
    }
    async likeNote(noteId: number): Promise<ApiResponse<null>> {
        return httpClient.post<null>(`/social/notes/${noteId}/like/`, undefined, undefined);
    }
    async getComments(targetType: string, targetId: number): Promise<ApiResponse<Comment[]>> {
        const params: GetCommentsParams = {
            target_type: targetType,
            target_id: targetId
        };
        return httpClient.get<Comment[]>('/social/comments/', params, undefined);
    }
    async createComment(targetType: string, targetId: number, content: string, parentId: number | undefined): Promise<ApiResponse<Comment>> {
        const params: CreateCommentParams = {
            target_type: targetType,
            target_id: targetId,
            content: content,
            parent_id: parentId
        };
        return httpClient.post<Comment>('/social/comments/', params, undefined);
    }
    async getGroups(): Promise<ApiResponse<BookGroup[]>> {
        return httpClient.get<BookGroup[]>('/social/groups/', undefined, undefined);
    }
    async createGroup(name: string, description: string | undefined, bookId: number | undefined): Promise<ApiResponse<BookGroup>> {
        const params: CreateGroupParams = {
            name: name,
            description: description,
            book_id: bookId
        };
        return httpClient.post<BookGroup>('/social/groups/', params, undefined);
    }
    async getGroupDetail(groupId: number): Promise<ApiResponse<BookGroup>> {
        return httpClient.get<BookGroup>(`/social/groups/${groupId}/`, undefined, undefined);
    }
    async joinGroup(groupId: number): Promise<ApiResponse<null>> {
        return httpClient.post<null>(`/social/groups/${groupId}/join/`, undefined, undefined);
    }
    async getGroupMembers(groupId: number): Promise<ApiResponse<GroupMember[]>> {
        return httpClient.get<GroupMember[]>(`/social/groups/${groupId}/members/`, undefined, undefined);
    }
    async report(targetType: string, targetId: number, reason: string, description: string | undefined): Promise<ApiResponse<Report>> {
        const params: ReportParams = {
            target_type: targetType,
            target_id: targetId,
            reason: reason,
            description: description
        };
        return httpClient.post<Report>('/social/reports/', params, undefined);
    }
}
export const socialApi = new SocialApi();
