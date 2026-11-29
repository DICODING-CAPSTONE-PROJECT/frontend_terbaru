import { FormEvent, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Logo, adminNavigate } from "../../components/admin/AdminUI";
import { authService, type AuthSession } from "../../services/authService";
import "../../styles/admin.css";

export default function AdminLoginPage({
  onLogin,
}: {
  onLogin: (session: AuthSession) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("admin@kalerose.com");
  const [password, setPassword] = useState("kalerose");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const session = await authService.login(email.trim(), password);
      onLogin(session);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email atau password salah.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-decoration decoration-left" />
      <div className="login-decoration decoration-right" />
      <section className="login-card">
        <Logo />
        <div className="login-heading">
          <span className="admin-eyebrow">ADMIN PORTAL</span>
          <h1>Welcome back</h1>
          <p>Sign in to manage Kalerose events and operations.</p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              marginBottom: "16px",
              padding: "10px 14px",
              borderRadius: "6px",
              backgroundColor: "#FAF0F1",
              border: "1px solid #E5B4BC",
              color: "#6B1D2F",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <label>
            Email
            <div className="input-with-icon">
              <Icon name="mail" size={18} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kalerose.com"
                disabled={isLoading}
              />
            </div>
          </label>
          <label>
            Password
            <div className="input-with-icon">
              <Icon name="lock" size={18} />
              <input
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
              >
                <Icon name="eye" size={18} />
              </button>
            </div>
          </label>
          <div className="login-options">
            <label className="checkbox">
              <input type="checkbox" defaultChecked />
              <span>Remember me</span>
            </label>
            <button type="button">Forgot password?</button>
          </div>
          <button className="login-button" type="submit" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Login to Dashboard"}
          </button>
        </form>
        <div className="auth-divider">
          <span>or</span>
        </div>
        <button
          type="button"
          className="register-button"
          onClick={() => adminNavigate("/admin/register")}
        >
          Register Admin Account
        </button>
        <p className="secure">
          <Icon name="lock" size={13} /> Secure admin access for authorized personnel only
        </p>
      </section>
      <p className="login-footer">© 2025 Kalerose Flowers & Events. All rights reserved.</p>
    </main>
  );
}