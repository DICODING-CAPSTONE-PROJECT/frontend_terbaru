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

function getAuthHeaders(): HeadersInit {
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