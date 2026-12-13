import { useEffect, useState } from "react";
import { adminNavigate } from "./components/admin/AdminUI";
import { HomePage } from "./pages/public/HomePage";
import AccountsManagePage from "./pages/super-admin/AccountsManagePage";
import type { AuthSession } from "./services/authService";

import DashboardAdminDS from "./pages/admin/demo";
import "./pages/admin/styles.css";

function normalizeRole(rawRole: unknown): "admin" | "superadmin" | null {
  if (typeof rawRole !== "string") return null;
  const cleaned = rawRole.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (cleaned === "superadmin") return "superadmin";
  if (cleaned === "admin") return "admin";
  return null;
}

function getStoredAuth(): AuthSession | null {
  const backendRaw = window.sessionStorage.getItem("kalerose_backend_session");
  if (backendRaw) {
    try {
      const parsed = JSON.parse(backendRaw) as AuthSession;
      const role = normalizeRole(parsed?.user?.role);
      if (parsed?.token && role) {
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

  try {
    const parsedUser = JSON.parse(rawUser);
    const role = normalizeRole(parsedUser?.role);
    if (!role) return null;
    return { token, user: { ...parsedUser, role } };
  } catch {
    return null;
  }
}

export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [auth, setAuth] = useState<AuthSession | null>(() => getStoredAuth());

  useEffect(() => {
    const syncState = () => {
      setPath(window.location.pathname);
      setAuth(getStoredAuth());
    };

    window.addEventListener("popstate", syncState);
    window.addEventListener("kalerose:auth-changed", syncState);
    window.addEventListener("storage", syncState);
    return () => {
      window.removeEventListener("popstate", syncState);
      window.removeEventListener("kalerose:auth-changed", syncState);
      window.removeEventListener("storage", syncState);
    };
  }, []);

  const role = auth?.user?.role ?? null;

  // Jika superadmin baru saja login di /admin atau /admin/login, arahkan otomatis ke /super-admin
  useEffect(() => {
    if (role === "superadmin" && (path === "/admin" || path === "/admin/login")) {
      window.history.replaceState({}, "", "/super-admin");
      setPath("/super-admin");
    }
  }, [role, path]);

  const handleLogout = () => {
    window.sessionStorage.removeItem("kalerose_backend_session");
    window.sessionStorage.removeItem("kalerose-token");
    window.sessionStorage.removeItem("kalerose-user");
    window.sessionStorage.removeItem("kalerose-role");
    setAuth(null);
    window.dispatchEvent(new Event("kalerose:auth-changed"));
    adminNavigate("/admin/login");
  };

  // Route Guard untuk Super Admin
  if (path === "/super-admin" || path === "/super-admin/accounts") {
    if (!auth || role !== "superadmin") {
      return <DashboardAdminDS />;
    }
    return <AccountsManagePage onLogout={handleLogout} />;
  }

  // Semua rute /admin ditangani oleh Dashboard DS
  if (path === "/admin" || path.startsWith("/admin/")) {
    return <DashboardAdminDS />;
  }

  return <HomePage />;
}

export default App;