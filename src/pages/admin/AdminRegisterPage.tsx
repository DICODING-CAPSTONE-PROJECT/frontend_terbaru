import { FormEvent, useState } from "react";
import { Icon } from "../../components/admin/AdminIcons";
import { Logo, adminNavigate } from "../../components/admin/AdminUI";
import "../../styles/admin.css";

export default function AdminRegisterPage({ onRegister }: { onRegister: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmation) {
      setError("Password confirmation does not match.");
      return;
    }
    setError("");
    onRegister();
  };

  return (
    <main className="login-page register-page">
      <div className="login-decoration decoration-left" />
      <div className="login-decoration decoration-right" />
      <section className="login-card register-card">
        <Logo />
        <div className="login-heading">
          <span className="admin-eyebrow">ADMIN REGISTRATION</span>
          <h1>Create your account</h1>
          <p>Set up your admin access to manage Kalerose operations.</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Full Name
            <div className="input-with-icon">
              <Icon name="users" size={18} />
              <input required type="text" placeholder="Enter your full name" />
            </div>
          </label>
          <label>
            Email Address
            <div className="input-with-icon">
              <Icon name="mail" size={18} />
              <input required type="email" placeholder="name@kalerose.com" />
            </div>
          </label>
          <div className="register-passwords">
            <label>
              Password
              <div className="input-with-icon">
                <Icon name="lock" size={18} />
                <input
                  required
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Min. 8 characters"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>
                  <Icon name="eye" size={18} />
                </button>
              </div>
            </label>
            <label>
              Confirm Password
              <div className="input-with-icon">
                <Icon name="lock" size={18} />
                <input
                  required
                  minLength={8}
                  type={showConfirmation ? "text" : "password"}
                  value={confirmation}
                  onChange={(e) => {
                    setConfirmation(e.target.value);
                    setError("");
                  }}
                  placeholder="Repeat password"
                />
                <button type="button" onClick={() => setShowConfirmation((value) => !value)}>
                  <Icon name="eye" size={18} />
                </button>
              </div>
            </label>
          </div>
          {error && <p className="form-error">{error}</p>}
          <label
            className="checkbox register-consent"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              margin: "4px 0 18px",
            }}
          >
            <input
              required
              type="checkbox"
              style={{ width: "14px", height: "14px", margin: 0, flexShrink: 0 }}
            />
            <span style={{ lineHeight: 1.4 }}>
              I confirm that I am authorized to access the Kalerose Admin Panel.
            </span>
          </label>
          <button className="login-button" type="submit">
            Create Admin Account
          </button>
        </form>
        <div className="auth-switch">
          <span>Already have an account?</span>
          <button type="button" onClick={() => adminNavigate("/admin/login")}>
            Sign in
          </button>
        </div>
        <p className="secure">
          <Icon name="lock" size={13} /> Your account information is securely protected
        </p>
      </section>
      <p className="login-footer">© 2025 Kalerose Flowers & Events. All rights reserved.</p>
    </main>
  );
}