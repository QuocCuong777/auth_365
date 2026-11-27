const TOKEN_KEY = 'week6_access_token';
const EXPIRES_KEY = 'week6_token_expires_at';

export const tokenStorage = {
  getToken(): string | null {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    if (this.isExpired()) {
      this.clear();
      return null;
    }
    return token;
  },

  getExpiresAt(): number | null {
    const raw = sessionStorage.getItem(EXPIRES_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  },

  setToken(token: string, expiresAt: number): void {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(EXPIRES_KEY, String(expiresAt));
  },

  isExpired(): boolean {
    const expiresAt = this.getExpiresAt();
    if (!expiresAt) return true;
    return Date.now() >= expiresAt;
  },

  clear(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EXPIRES_KEY);
  },
};
