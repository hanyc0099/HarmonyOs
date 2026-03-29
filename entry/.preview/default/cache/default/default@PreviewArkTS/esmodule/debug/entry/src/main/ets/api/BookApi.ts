import { httpClient } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
import type { ApiResponse } from "@normalized:N&&&entry/src/main/ets/api/HttpClient&";
export interface Author {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface Book {
    id: number;
    title: string;
    author: Author;
    cover: string;
    description: string;
    category: string;
    status: string;
    is_serial: boolean;
    word_count: number;
    read_count: number;
    collect_count: number;
    created_at: string;
}
export interface HotBook {
    id: number;
    title: string;
    author: string;
    cover: string;
    category: string;
    rating: number;
    readCount: string;
    friendCount: number;
}
export interface Chapter {
    id: number;
    title: string;
    order_num: number;
    status: string;
    created_at: string;
}
export interface ChapterDetail extends Chapter {
    book: number;
    content: string;
}
export interface ShelfBook {
    book_id: number;
    title: string;
    author_name: string;
    category: string;
    cover: string;
    progress: number;
    shelf_status: string;
    last_read: string;
}
export interface Creator {
    id: number;
    nickname: string;
    avatar: string;
    role: string;
}
export interface Journal {
    id: number;
    title: string;
    cover: string;
    description: string;
    creator: Creator;
    subscribe_count: number;
    is_subscribed: boolean;
    created_at: string;
}
interface BookListParams {
    category?: string;
    keyword?: string;
}
interface ShelfParams {
    status: string;
}
interface AddShelfParams {
    book_id: number;
    shelf_status: string;
}
interface UpdateShelfParams {
    shelf_status?: string;
    progress?: number;
    chapter_id?: number;
}
interface SaveProgressParams {
    book_id: number;
    chapter_id?: number;
    progress: number;
}
class BookApi {
    async getHotBooks(): Promise<ApiResponse<HotBook[]>> {
        return httpClient.get<HotBook[]>('/books/hot/', undefined, undefined);
    }
    async searchBooks(keyword: string): Promise<ApiResponse<Book[]>> {
        const params: BookListParams = {
            keyword: keyword
        };
        return httpClient.get<Book[]>('/books/list/', params, undefined);
    }
    async getBookList(category: string | undefined, keyword: string | undefined): Promise<ApiResponse<Book[]>> {
        const params: BookListParams = {
            category: category,
            keyword: keyword
        };
        return httpClient.get<Book[]>('/books/list/', params, undefined);
    }
    async getBookDetail(bookId: number): Promise<ApiResponse<Book>> {
        return httpClient.get<Book>(`/books/detail/${bookId}/`, undefined, undefined);
    }
    async getChapters(bookId: number): Promise<ApiResponse<Chapter[]>> {
        return httpClient.get<Chapter[]>(`/books/chapters/${bookId}/`, undefined, undefined);
    }
    async getChapterDetail(chapterId: number): Promise<ApiResponse<ChapterDetail>> {
        return httpClient.get<ChapterDetail>(`/books/chapter/${chapterId}/`, undefined, undefined);
    }
    async getShelf(status: string): Promise<ApiResponse<ShelfBook[]>> {
        const params: ShelfParams = {
            status: status
        };
        return httpClient.get<ShelfBook[]>('/books/shelf/', params, undefined);
    }
    async addToShelf(bookId: number, shelfStatus: string): Promise<ApiResponse<ShelfBook>> {
        const params: AddShelfParams = {
            book_id: bookId,
            shelf_status: shelfStatus
        };
        return httpClient.post<ShelfBook>('/books/shelf/', params, undefined);
    }
    async updateShelfItem(bookId: number, data: UpdateShelfParams): Promise<ApiResponse<ShelfBook>> {
        return httpClient.put<ShelfBook>(`/books/shelf/${bookId}/`, data, undefined);
    }
    async removeFromShelf(bookId: number): Promise<ApiResponse<null>> {
        return httpClient.delete<null>(`/books/shelf/${bookId}/`, undefined);
    }
    async saveProgress(bookId: number, chapterId: number | undefined, progress: number): Promise<ApiResponse<null>> {
        const params: SaveProgressParams = {
            book_id: bookId,
            chapter_id: chapterId,
            progress: progress
        };
        return httpClient.post<null>('/books/progress/', params, undefined);
    }
    async getJournals(): Promise<ApiResponse<Journal[]>> {
        return httpClient.get<Journal[]>('/books/journals/', undefined, undefined);
    }
    async subscribeJournal(journalId: number): Promise<ApiResponse<null>> {
        return httpClient.post<null>(`/books/journals/${journalId}/subscribe/`, undefined, undefined);
    }
}
export const bookApi = new BookApi();
