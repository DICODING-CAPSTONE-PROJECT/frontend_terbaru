import * as React from "react";
import { KaleroseLogin } from "@/components/ui/kalerose-login";
import { adminNavigate } from "../../components/admin/AdminUI";

import { fetchPrivateData, sessionRequest, SESSION_EXPIRED } from "@/services/standalone.service";
import { getDataSource } from "@/services/dashboard.service";
import { loginBackend, type BackendSession } from "@/services/backend-api.service";
import "./styles.css";
const Dashboard = React.lazy(() => import("@/components/ui/dashboard-with-collapsible-sidebar"));
const BACKEND_SESSION_KEY = "kalerose_backend_session";

function BackendApp() {
  const [session, setSession] = React.useState<BackendSession | null>(() => {
    try {
      const saved = sessionStorage.getItem(BACKEND_SESSION_KEY);
      return saved ? (JSON.parse(saved) as BackendSession) : null;
    } catch {
      return null;
    }
  });

  function handleLogout() {
    sessionStorage.removeItem(BACKEND_SESSION_KEY);
    sessionStorage.removeItem("kalerose-token");
    sessionStorage.removeItem("kalerose-user");
    sessionStorage.removeItem("kalerose-role");
    window.dispatchEvent(new Event("kalerose:auth-changed"));
    setSession(null);
    adminNavigate("/admin/login");
  }

  if (session) return <Dashboard apiSession={session} onLogout={handleLogout} />;
  return (
    <KaleroseLogin
      onLogin={async (email, password, signal) => {
        const next = await loginBackend(email, password, signal);
        if (!signal.aborted) {
          const normalizedRole = String(next.user.role || "")
            .trim()
            .toLowerCase()
            .replace(/[\s_-]+/g, "") === "superadmin"
            ? "superadmin"
            : "admin";

          const normalizedSession: BackendSession = {
            ...next,
            user: { ...next.user, role: normalizedRole },
          };

          sessionStorage.setItem(BACKEND_SESSION_KEY, JSON.stringify(normalizedSession));
          sessionStorage.setItem("kalerose-token", normalizedSession.token);
          sessionStorage.setItem("kalerose-user", JSON.stringify(normalizedSession.user));
          sessionStorage.setItem("kalerose-role", normalizedRole);

          if (normalizedRole === "superadmin") {
            window.history.pushState({}, "", "/super-admin");
            window.dispatchEvent(new PopStateEvent("popstate"));
          } else if (window.location.pathname === "/admin/login") {
            window.history.pushState({}, "", "/admin/dashboard");
            window.dispatchEvent(new PopStateEvent("popstate"));
          }

          window.dispatchEvent(new Event("kalerose:auth-changed"));
          setSession(normalizedSession);
        }
      }}
    />
  );
}

export default function DemoOne() {
  const source = getDataSource();
  return (
    <React.Suspense fallback={<p role="status">Memuat dasbor…</p>}>
      {source === "api" ? <BackendApp /> : source === "standalone" ? <StandaloneApp /> : <LocalApp />}
    </React.Suspense>
  );
}

function LocalApp() {
  const [isDemoLoggedIn, setIsDemoLoggedIn] = React.useState(false);

  React.useEffect(() => {
    const login = () => setIsDemoLoggedIn(true);
    window.addEventListener("kalerose-demo-login", login);
    return () => window.removeEventListener("kalerose-demo-login", login);
  }, []);

  return isDemoLoggedIn ? <Dashboard onLogout={() => setIsDemoLoggedIn(false)} /> : <KaleroseLogin />;
}

function StandaloneApp() {
  const [expiresAt, setExpiresAt] = React.useState<number | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const controller = new AbortController();
    const expire = () => setExpiresAt(null);
    window.addEventListener(SESSION_EXPIRED, expire);
    fetchPrivateData("/__kalerose/session", { signal: controller.signal })
      .then(async response => {
        if (response.ok) setExpiresAt((await response.json()).expiresAt);
        else if (response.status !== 401) setError("Sesi tidak dapat diperiksa.");
      })
      .catch(() => { if (!controller.signal.aborted) setError("Sesi tidak dapat diperiksa."); })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => {
      controller.abort();
      window.removeEventListener(SESSION_EXPIRED, expire);
    };
  }, []);

  React.useEffect(() => {
    if (!expiresAt) return;
    const expire = () => { if (Date.now() >= expiresAt) setExpiresAt(null); };
    const checkSession = () => {
      expire();
      void fetchPrivateData("/__kalerose/session").catch(() => {});
    };
    const timeout = window.setTimeout(expire, Math.max(0, expiresAt - Date.now()));
    const interval = window.setInterval(checkSession, 30_000);
    window.addEventListener("focus", checkSession);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
      window.removeEventListener("focus", checkSession);
    };
  }, [expiresAt]);

  async function logout() {
    if (loggingOut) return;
    setError("");
    setLoggingOut(true);
    try {
      const response = await sessionRequest("logout");
      if (!response.ok) throw new Error();
      setExpiresAt(null);
    } catch {
      setError("Gagal mengakhiri sesi. Coba keluar lagi.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (checking) return <p role="status">Memeriksa sesi…</p>;
  return <>
    {error && <p role="alert">{error}</p>}
    {expiresAt ? <Dashboard onLogout={logout} /> :
      <KaleroseLogin onLogin={async (email, password, signal) => {
        setError("");
        const response = await sessionRequest("login", { email, password }, signal);
        if (response.status === 401) throw new Error("Email atau kata sandi tidak sesuai.");
        if (response.status === 429) throw new Error("Terlalu banyak percobaan. Tunggu sebentar dan coba lagi.");
        if (!response.ok) throw new Error("Login gagal. Hubungi pengelola akun.");
        const session = await fetchPrivateData("/__kalerose/session", { signal });
        if (!session.ok) throw new Error("Sesi tidak dapat dimulai.");
        setExpiresAt((await session.json()).expiresAt);
      }} />}
  </>;
}