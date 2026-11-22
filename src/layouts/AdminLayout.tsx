import { ReactNode, useEffect, useState } from "react";
import { Icon, IconName } from "../components/admin/AdminIcons";
import { Logo, adminNavigate } from "../components/admin/AdminUI";
import "../styles/admin.css";

const navItems = [
  { label: "Dashboard", icon: "dashboard" as IconName, path: "/admin/dashboard" },
  { label: "Manage Events", icon: "events" as IconName, path: "/admin/events" },
  { label: "Event Participants", icon: "participants" as IconName, path: "/admin/participants" },
  { label: "Product Catalog", icon: "catalog" as IconName, path: "/admin/products" },
  { label: "Sales Report", icon: "report" as IconName, path: "/admin/reports" },
];

export default function AdminLayout({
  path,
  onLogout,
  children,
}: {
  path: string;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const toggleSidebar = () => setSidebarOpen((prev) => !prev);
    window.addEventListener("toggle-admin-sidebar", toggleSidebar);
    return () => window.removeEventListener("toggle-admin-sidebar", toggleSidebar);
  }, []);

  const handleNav = (targetPath: string) => {
    setSidebarOpen(false);
    adminNavigate(targetPath);
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <Logo light />
        </div>
        <nav>
          <p className="nav-label">ADMIN MENU</p>
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              className={`nav-item ${path === item.path ? "active" : ""}`}
              onClick={() => handleNav(item.path)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {path === item.path && <span className="active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="support-note">
            <span>Need help?</span>
            <small>Contact Kalerose support</small>
          </div>
          <button type="button" className="nav-item logout" onClick={onLogout}>
            <Icon name="logout" size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <div className="main-area">{children}</div>
    </div>
  );
}