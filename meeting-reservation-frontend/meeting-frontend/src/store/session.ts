import type { SessionUser } from '@/types';

const KEY = 'mrs.session';

// 去掉 JWT 后，登录态仅靠前端 localStorage 维持（课设范围内可接受）。
export class Session {
  static get(): SessionUser | null {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  }

  static set(user: SessionUser): void {
    localStorage.setItem(KEY, JSON.stringify(user));
  }

  static clear(): void {
    localStorage.removeItem(KEY);
  }
}
