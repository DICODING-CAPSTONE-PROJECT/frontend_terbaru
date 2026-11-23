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

export function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", updatePath);
    return () => window.removeEventListener("popstate", updatePath);
  }, []);

  const role = window.sessionStorage.getItem("kalerose-role");

  const handleLogin = (email: string) => {
    const normalized = email.toLowerCase().trim();
    const isSuperAdmin =
      normalized === "amelia@kalerose.com" || normalized.includes("superadmin");

    if (isSuperAdmin) {
      window.sessionStorage.setItem("kalerose-role", "super-admin");
      adminNavigate("/super-admin/accounts");
    } else {
      window.sessionStorage.setItem("kalerose-role", "admin");
      adminNavigate("/admin/dashboard");
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("kalerose-role");
    adminNavigate("/admin/login");
  };

  // Route Guard untuk Super Admin
  if (path === "/super-admin" || path === "/super-admin/accounts") {
    if (role !== "super-admin") {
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
          window.sessionStorage.setItem("kalerose-role", "admin");
          adminNavigate("/admin/dashboard");
        }}
      />
    );
  }

  // Route Guard untuk Staff Admin (Super Admin juga bisa mengakses dashboard operasional)
  if (path.startsWith("/admin/")) {
    if (!role) {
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