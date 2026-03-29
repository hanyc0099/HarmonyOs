import http from "@ohos:net.http";
import promptAction from "@ohos:promptAction";
import fileIo from "@ohos:file.fs";
import util from "@ohos:util";
const BASE_URL = 'http://192.168.10.3:8000/api';
const MEDIA_BASE_URL = 'http://192.168.10.3:8000';
interface RequestOptions {
    hideError?: boolean;
}
interface ApiResponse<T> {
    code: number;
    message?: string;
    data?: T;
    errors?: Record<string, string[]>;
}
interface DataEntry {
    key: string;
    value: string | number | boolean | null | undefined;
}
class HttpClient {
    private token: string = '';
    setToken(token: string): void {
        this.token = token;
        AppStorage.setOrCreate('token', token);
    }
    getToken(): string {
        if (!this.token) {
            this.token = AppStorage.get('token') || '';
        }
        return this.token;
    }
    clearToken(): void {
        this.token = '';
        AppStorage.delete('token');
    }
    getMediaUrl(path: string | undefined): string {
        if (!path) {
            return '';
        }
        if (path.startsWith('http')) {
            return path;
        }
        return `${MEDIA_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
    }
    private buildUrl(path: string): string {
        if (path.startsWith('http')) {
            return path;
        }
        return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
    }
    private buildQueryString(data: object): string {
        const parts: string[] = [];
        const entries: [
            string,
            string | number | boolean | null | undefined
        ][] = Object.entries(data);
        for (let i = 0; i < entries.length; i++) {
            const key: string = entries[i][0];
            const value: string | number | boolean | null | undefined = entries[i][1];
            if (value !== undefined && value !== null) {
                parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
            }
        }
        return parts.join('&');
    }
    private async request<T>(method: string, path: string, data: object | undefined, options: RequestOptions | undefined): Promise<ApiResponse<T>> {
        const httpRequest = http.createHttp();
        const headers: Record<string, string> = {
            'Content-Type': 'application/json'
        };
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        const url = this.buildUrl(path);
        try {
            let response: http.HttpResponse;
            if (method === 'GET') {
                let fullUrl = url;
                if (data) {
                    const queryString = this.buildQueryString(data);
                    if (queryString.length > 0) {
                        fullUrl += `?${queryString}`;
                    }
                }
                response = await httpRequest.request(fullUrl, {
                    method: http.RequestMethod.GET,
                    header: headers,
                    expectDataType: http.HttpDataType.OBJECT
                });
            }
            else {
                response = await httpRequest.request(url, {
                    method: this.getMethod(method),
                    header: headers,
                    extraData: data ? JSON.stringify(data) : undefined,
                    expectDataType: http.HttpDataType.OBJECT
                });
            }
            httpRequest.destroy();
            if (response.responseCode >= 200 && response.responseCode < 300) {
                const result = response.result as ApiResponse<T>;
                if (result.code !== 200) {
                    if (!options || !options.hideError) {
                        promptAction.showToast({
                            message: result.message || '请求失败',
                            duration: 2000
                        });
                    }
                }
                return result;
            }
            else {
                const errorMsg = `请求失败: ${response.responseCode}`;
                if (!options || !options.hideError) {
                    promptAction.showToast({ message: errorMsg, duration: 2000 });
                }
                return { code: response.responseCode, message: errorMsg };
            }
        }
        catch (error) {
            const errorMsg = '网络错误，请检查网络连接';
            if (!options || !options.hideError) {
                promptAction.showToast({ message: errorMsg, duration: 2000 });
            }
            console.error('HTTP Error:', error);
            return { code: -1, message: errorMsg };
        }
    }
    private getMethod(method: string): http.RequestMethod {
        switch (method) {
            case 'POST': return http.RequestMethod.POST;
            case 'PUT': return http.RequestMethod.PUT;
            case 'DELETE': return http.RequestMethod.DELETE;
            default: return http.RequestMethod.GET;
        }
    }
    async get<T>(path: string, params: object | undefined, options: RequestOptions | undefined): Promise<ApiResponse<T>> {
        return this.request<T>('GET', path, params, options);
    }
    async post<T>(path: string, data: object | undefined, options: RequestOptions | undefined): Promise<ApiResponse<T>> {
        return this.request<T>('POST', path, data, options);
    }
    async put<T>(path: string, data: object | undefined, options: RequestOptions | undefined): Promise<ApiResponse<T>> {
        return this.request<T>('PUT', path, data, options);
    }
    async delete<T>(path: string, options: RequestOptions | undefined): Promise<ApiResponse<T>> {
        return this.request<T>('DELETE', path, undefined, options);
    }
    async uploadFile<T>(path: string, fileUri: string, fileKey: string): Promise<ApiResponse<T>> {
        const httpRequest = http.createHttp();
        const url = this.buildUrl(path);
        const token = this.getToken();
        try {
            // 读取文件
            const file = fileIo.openSync(fileUri, fileIo.OpenMode.READ_ONLY);
            const stat = fileIo.statSync(file.fd);
            const buffer = new ArrayBuffer(stat.size);
            fileIo.readSync(file.fd, buffer);
            fileIo.closeSync(file);
            // 构建multipart/form-data
            const boundary = '----WebKitFormBoundary' + Date.now();
            const contentType = `multipart/form-data; boundary=${boundary}`;
            // 构建请求体
            const encoder = new util.TextEncoder();
            const decoder = new util.TextDecoder();
            let body = '';
            body += `--${boundary}\r\n`;
            body += `Content-Disposition: form-data; name="${fileKey}"; filename="avatar.jpg"\r\n`;
            body += `Content-Type: image/jpeg\r\n\r\n`;
            const headerBytes = encoder.encode(body);
            const footerBytes = encoder.encode(`\r\n--${boundary}--\r\n`);
            // 合并数据
            const totalLength = headerBytes.byteLength + buffer.byteLength + footerBytes.byteLength;
            const combinedBuffer = new ArrayBuffer(totalLength);
            const combinedView = new Uint8Array(combinedBuffer);
            combinedView.set(new Uint8Array(headerBytes.buffer), 0);
            combinedView.set(new Uint8Array(buffer), headerBytes.byteLength);
            combinedView.set(new Uint8Array(footerBytes.buffer), headerBytes.byteLength + buffer.byteLength);
            const headers: Record<string, string> = {
                'Content-Type': contentType
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            const response = await httpRequest.request(url, {
                method: http.RequestMethod.POST,
                header: headers,
                extraData: combinedBuffer,
                expectDataType: http.HttpDataType.OBJECT
            });
            httpRequest.destroy();
            if (response.responseCode >= 200 && response.responseCode < 300) {
                const result = response.result as ApiResponse<T>;
                if (result.code !== 200) {
                    promptAction.showToast({
                        message: result.message || '上传失败',
                        duration: 2000
                    });
                }
                return result;
            }
            else {
                const errorMsg = `上传失败: ${response.responseCode}`;
                promptAction.showToast({ message: errorMsg, duration: 2000 });
                return { code: response.responseCode, message: errorMsg };
            }
        }
        catch (error) {
            const errorMsg = '上传失败，请检查网络';
            promptAction.showToast({ message: errorMsg, duration: 2000 });
            console.error('Upload Error:', error);
            return { code: -1, message: errorMsg };
        }
    }
}
export const httpClient = new HttpClient();
export type { ApiResponse, RequestOptions };
