import { ReactNode } from "react";
import logoBurgundy from "../../assets/kalerose-logo-burgundy.png";
import logoWhite from "../../assets/kalerose-logo-white.png";
import { Icon } from "./AdminIcons";

export function adminNavigate(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <img
      className={`brand-logo ${light ? "brand-logo-light" : "brand-logo-burgundy"}`}
      src={light ? logoWhite : logoBurgundy}
      alt="Kalerose Florist"
    />
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${status.toLowerCase()}`}>
      <i />
      {status}
    </span>
  );
}

export function Topbar({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => window.dispatchEvent(new Event("toggle-admin-sidebar"))}
        >
          <Icon name="menu" size={20} />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="topbar-actions">
        {children}
        <button className="profile" type="button">
          <span className="avatar">AR</span>
          <span className="profile-copy">
            <strong>Amelia Rose</strong>
            <small>Admin</small>
          </span>
          <Icon name="chevron" size={15} className="profile-chevron" />
        </button>
      </div>
    </header>
  );
}