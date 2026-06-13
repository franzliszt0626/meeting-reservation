import axios, { type AxiosInstance } from 'axios';
import type { Result } from '@/types';
import { Session } from '@/store/session';

// 统一的 HTTP 客户端：基地址 /api（开发期由 vite 代理到后端）。
// 去掉了 JWT/Spring Security，按约定把身份放进请求头，后端可选读。
export class HttpClient {
  private readonly instance: AxiosInstance;

  constructor(baseURL = '/api') {
    this.instance = axios.create({ baseURL, timeout: 10000 });

    this.instance.interceptors.request.use((config) => {
      const user = Session.get();
      if (user) {
        config.headers.set('X-User-Id', user.userId);
        config.headers.set('X-User-Role', String(user.role));
      }
      return config;
    });
  }

  // 统一拆 Result 包：code !== 200 视为业务错误，向上抛 msg。
  private unwrap<T>(result: Result<T>): T {
    if (result.code !== 200) {
      throw new Error(result.msg || '请求失败');
    }
    return result.data;
  }

  async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const { data } = await this.instance.get<Result<T>>(url, { params });
    return this.unwrap(data);
  }

  async post<T>(url: string, body?: unknown): Promise<T> {
    const { data } = await this.instance.post<Result<T>>(url, body);
    return this.unwrap(data);
  }

  async put<T>(url: string, body?: unknown): Promise<T> {
    const { data } = await this.instance.put<Result<T>>(url, body);
    return this.unwrap(data);
  }

  async delete<T>(url: string): Promise<T> {
    const { data } = await this.instance.delete<Result<T>>(url);
    return this.unwrap(data);
  }
}
