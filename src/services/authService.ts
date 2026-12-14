const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const API_BASE_URL = RAW_BASE_URL.endsWith("/api/v1") ? RAW_BASE_URL : `${RAW_BASE_URL}/api/v1`;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "superadmin";
  division?: string;
  created_at?: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export function normalizeAuthRole(rawRole: unknown): "admin" | "superadmin" | null {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (cleaned === "superadmin") return "superadmin";
  if (cleaned === "admin") return "admin";
  return null;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
    return false;
  }
  return payload.exp < Math.floor(Date.now() / 1000);
}

export function clearAuthSession(): void {
  window.sessionStorage.removeItem("kalerose_backend_session");
  window.sessionStorage.removeItem("kalerose-token");
  window.sessionStorage.removeItem("kalerose-user");
  window.sessionStorage.removeItem("kalerose-role");
  window.sessionStorage.removeItem("kalerose_jwt_token");
  window.dispatchEvent(new Event("kalerose:auth-changed"));
}

export function getVerifiedStoredAuth(): AuthSession | null {
  const backendRaw = window.sessionStorage.getItem("kalerose_backend_session");
  if (backendRaw) {
    try {
      const parsed = JSON.parse(backendRaw) as AuthSession;
      const role = normalizeAuthRole(parsed?.user?.role);
      if (parsed?.token && role) {
        if (isJwtExpired(parsed.token)) {
          clearAuthSession();
          return null;
        }
        return {
          ...parsed,
          user: { ...parsed.user, role },
        };
      }
    } catch {
      // Lanjut cek kunci fallback
    }
  }

  const token = window.sessionStorage.getItem("kalerose-token");
  const rawUser = window.sessionStorage.getItem("kalerose-user");
  if (!token || !rawUser) return null;

  if (isJwtExpired(token)) {
    clearAuthSession();
    return null;
  }

  try {
    const parsedUser = JSON.parse(rawUser);
    const role = normalizeAuthRole(parsedUser?.role);
    if (!role) return null;
    return { token, user: { ...parsedUser, role } };
  } catch {
    return null;
  }
}

function getStoredToken(): string | null {
  const direct = window.sessionStorage.getItem("kalerose-token");
  if (direct) return direct;

  const backendRaw = window.sessionStorage.getItem("kalerose_backend_session");
  if (!backendRaw) return null;
  try {
    const parsed = JSON.parse(backendRaw) as { token?: string };
    return parsed?.token ?? null;
  } catch {
    return null;
  }
}

export function getAuthHeaders(): Record<string, string> {
  const token = getStoredToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || "Terjadi kesalahan pada server.");
  }
  return json.data as T;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthSession> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<AuthSession>(res);
  },

  async getAdmins(): Promise<AuthUser[]> {
    const res = await fetch(`${API_BASE_URL}/auth/admins`, {
      method: "GET",
      headers: getAuthHeaders(),
    });
    return handleResponse<AuthUser[]>(res);
  },

  async createAdmin(payload: {
    name: string;
    division: string;
    email: string;
    password: string;
  }): Promise<AuthUser> {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse<AuthUser>(res);
  },

  async resetAdminPassword(
    id: string,
  ): Promise<{ id: string; name: string; email: string; temporaryPassword: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/admins/${id}/reset-password`, {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
    return handleResponse(res);
  },

  async deleteAdmin(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/auth/admins/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    await handleResponse(res);
  },
};