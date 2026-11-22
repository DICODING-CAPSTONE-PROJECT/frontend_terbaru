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

export function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", updatePath);
    return () => window.removeEventListener("popstate", updatePath);
  }, []);

  if (path === "/admin" || path === "/admin/login") {
    return <AdminLoginPage onLogin={() => adminNavigate("/admin/dashboard")} />;
  }

  if (path === "/admin/register") {
    return <AdminRegisterPage onRegister={() => adminNavigate("/admin/dashboard")} />;
  }

  if (path.startsWith("/admin/")) {
    return (
      <AdminLayout path={path} onLogout={() => adminNavigate("/admin/login")}>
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