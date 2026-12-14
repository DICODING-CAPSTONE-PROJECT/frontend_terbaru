import { useEffect, useState } from "react";
import { adminNavigate } from "./components/admin/AdminUI";
import { HomePage } from "./pages/public/HomePage";
import AccountsManagePage from "./pages/super-admin/AccountsManagePage";
import {
  clearAuthSession,
  getVerifiedStoredAuth,
  type AuthSession,
} from "./services/authService";

import DashboardAdminDS from "./pages/admin/demo";

export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [auth, setAuth] = useState<AuthSession | null>(() => getVerifiedStoredAuth());

  useEffect(() => {
    const syncState = () => {
      setPath(window.location.pathname);
      setAuth(getVerifiedStoredAuth());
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
  const isSuperAdminRoute =
    path === "/super-admin" || path === "/super-admin/accounts";

  // Jika superadmin baru saja login di /admin atau /admin/login, arahkan otomatis ke /super-admin
  useEffect(() => {
    if (role === "superadmin" && (path === "/admin" || path === "/admin/login")) {
      window.history.replaceState({}, "", "/super-admin");
      setPath("/super-admin");
    }
  }, [role, path]);

  // Redirect otomatis jika user belum terautentikasi atau bukan superadmin mencoba akses rute super-admin
  useEffect(() => {
    if (isSuperAdminRoute && (!auth || role !== "superadmin")) {
      const target = auth ? "/admin/dashboard" : "/admin/login";
      window.history.replaceState({}, "", target);
      setPath(target);
    }
  }, [isSuperAdminRoute, auth, role]);

  const handleLogout = () => {
    clearAuthSession();
    setAuth(null);
    adminNavigate("/admin/login");
  };

  // Route Guard DOM untuk Super Admin (tidak me-render apapun ke DOM jika role tidak sesuai)
  if (isSuperAdminRoute) {
    if (!auth || role !== "superadmin") return null;
    return (
      <div className="admin-scope">
        <AccountsManagePage onLogout={handleLogout} />
      </div>
    );
  }

  // Semua rute /admin ditangani oleh Dashboard DS
  if (path === "/admin" || path.startsWith("/admin/")) {
    return (
      <div className="admin-scope">
        <DashboardAdminDS />
      </div>
    );
  }

  return <HomePage />;
}

export default App;