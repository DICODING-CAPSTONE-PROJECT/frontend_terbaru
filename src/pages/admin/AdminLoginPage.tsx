import { FormEvent, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Logo, adminNavigate } from "../../components/admin/AdminUI";
import "../../styles/admin.css";

export default function AdminLoginPage({
  onLogin,
}: {
  onLogin: (email: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("admin@kalerose.com");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(email);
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
        <form onSubmit={submit}>
          <label>
            Email or Username
            <div className="input-with-icon">
              <Icon name="mail" size={18} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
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
                defaultValue="kalerose"
                placeholder="Enter your password"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)}>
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
          <button className="login-button" type="submit">
            Login to Dashboard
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