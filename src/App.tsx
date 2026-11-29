import { useEffect, useState } from "react";
import { adminNavigate } from "./components/admin/AdminUI";
import AdminLayout from "./layouts/AdminLayout";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminRegisterPage from "./pages/admin/AdminRegisterPage";
import DashboardPage from "./pages/admin/DashboardPage";
import EventsManagePage from "./pages/admin/EventsManagePage";
import ParticipantsPage from "./pages/admin/ParticipantsPage";
import ProductsManagePage from "./pages/admin/ProductsManagePage";
import SalesReportPage from "./pages/admin/SalesReportPage";
import { HomePage } from "./pages/public/HomePage";
import AccountsManagePage from "./pages/super-admin/AccountsManagePage";
import type { AuthSession } from "./services/authService";

function getStoredAuth(): AuthSession | null {
  const token = window.sessionStorage.getItem("kalerose-token");
  const rawUser = window.sessionStorage.getItem("kalerose-user");
  if (!token || !rawUser) return null;

  try {
    return { token, user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [auth, setAuth] = useState<AuthSession | null>(() => getStoredAuth());

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", updatePath);
    return () => window.removeEventListener("popstate", updatePath);
  }, []);

  const role = auth?.user.role ?? null;

  const handleLogin = (session: AuthSession) => {
    window.sessionStorage.setItem("kalerose-token", session.token);
    window.sessionStorage.setItem("kalerose-user", JSON.stringify(session.user));
    window.sessionStorage.setItem("kalerose-role", session.user.role);
    setAuth(session);

    if (session.user.role === "superadmin") {
      adminNavigate("/super-admin/accounts");
    } else {
      adminNavigate("/admin/dashboard");
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("kalerose-token");
    window.sessionStorage.removeItem("kalerose-user");
    window.sessionStorage.removeItem("kalerose-role");
    setAuth(null);
    adminNavigate("/admin/login");
  };

  // Route Guard untuk Super Admin
  if (path === "/super-admin" || path === "/super-admin/accounts") {
    if (!auth || role !== "superadmin") {
      return <AdminLoginPage onLogin={handleLogin} />;
    }
    return <AccountsManagePage onLogout={handleLogout} />;
  }

  // Halaman Login & Register
  if (path === "/admin" || path === "/admin/login") {
    return <AdminLoginPage onLogin={handleLogin} />;
  }

  if (path === "/admin/register") {
    return (
      <AdminRegisterPage
        onRegister={() => {
          adminNavigate("/admin/login");
        }}
      />
    );
  }

  // Route Guard untuk Staff Admin (Super Admin juga bisa mengakses dashboard operasional)
  if (path.startsWith("/admin/")) {
    if (!auth || !role) {
      return <AdminLoginPage onLogin={handleLogin} />;
    }

    return (
      <AdminLayout path={path} onLogout={handleLogout}>
        {path === "/admin/events" ? (
          <EventsManagePage />
        ) : path === "/admin/participants" ? (
          <ParticipantsPage />
        ) : path === "/admin/products" ? (
          <ProductsManagePage />
        ) : path === "/admin/reports" ? (
          <SalesReportPage />
        ) : (
          <DashboardPage />
        )}
      </AdminLayout>
    );
  }

  return <HomePage />;
}

export default App;