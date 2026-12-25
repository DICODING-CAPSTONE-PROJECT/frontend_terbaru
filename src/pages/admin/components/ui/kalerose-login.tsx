import * as React from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, RefreshCw, ShieldCheck } from "lucide-react";
import logo from "@/assets/rosma-logo-burgundy.png";
import { ImageSlider } from "./image-slider";

const images = [
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1200&q=85",
  "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=1200&q=85",
  "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=1200&q=85",
];

function generateCaptchaCode(length = 5): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export function KaleroseLogin({
  onLogin,
}: {
  onLogin?: (email: string, password: string, signal: AbortSignal) => Promise<void>;
} = {}) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [showResetHelp, setShowResetHelp] = React.useState(false);

  // State keamanan CAPTCHA kode acak & lockout percobaan gagal
  const [captchaCode, setCaptchaCode] = React.useState<string>(() => generateCaptchaCode(5));
  const [captchaInput, setCaptchaInput] = React.useState("");
  const [failedAttempts, setFailedAttempts] = React.useState(0);
  const [lockoutRemaining, setLockoutRemaining] = React.useState(0);

  const request = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => request.current?.abort(), []);

  React.useEffect(() => {
    if (lockoutRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutRemaining]);

  const regenerateCaptcha = () => {
    setCaptchaCode(generateCaptchaCode(5));
    setCaptchaInput("");
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lockoutRemaining > 0) {
      setError(
        `Anda baru saja beberapa kali gagal masuk. Demi keamanan akun, silakan tunggu ${lockoutRemaining} detik lalu coba lagi.`
      );
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setError(
        "Kode verifikasi belum cocok. Silakan ketik ulang 5 karakter yang tampil di kotak sebelah kiri."
      );
      regenerateCaptcha();
      return;
    }

    if (!onLogin) {
      window.dispatchEvent(new Event("kalerose-demo-login"));
      return;
    }
    if (request.current) return;

    const form = new FormData(event.currentTarget);
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");

    try {
      await onLogin(
        String(form.get("email")).trim(),
        String(form.get("password")),
        controller.signal
      );
      setFailedAttempts(0);
    } catch (cause) {
      if (!controller.signal.aborted) {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        regenerateCaptcha();

        if (nextFailed >= MAX_FAILED_ATTEMPTS) {
          setLockoutRemaining(LOCKOUT_SECONDS);
          setFailedAttempts(0);
          setError(
            `Anda sudah 5 kali gagal masuk. Demi keamanan akun, silakan istirahat sebentar dan coba lagi dalam ${LOCKOUT_SECONDS} detik. Pastikan email dan kata sandi sudah benar, atau hubungi Super Admin jika lupa kata sandi.`
          );
        } else {
          setError(
            cause instanceof Error
              ? cause.message
              : "Belum berhasil masuk. Pastikan email dan kata sandi sudah benar, lalu periksa koneksi internet Anda."
          );
        }
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="grid min-h-[650px] w-full max-w-6xl overflow-hidden rounded-[10px] bg-[var(--card)] shadow-[0_24px_90px_rgba(83,51,47,0.12)] lg:grid-cols-2"
      >
        <div className="hidden min-h-[650px] lg:block">
          <ImageSlider images={images} />
        </div>

        <div className="flex items-center justify-center px-7 py-12 sm:px-14 lg:px-16">
          <div className="w-full max-w-sm">
            <img src={logo} alt="KALEROSE Florist" className="mb-10 w-48" />
            <h2 className="font-serif text-4xl text-[#503832]">Selamat Datang</h2>
            <p className="mb-8 mt-3 text-sm leading-6 text-[#76524F]">
              Masuk untuk mengelola produk, penjualan, dan agenda Kalerose.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#604943]">
                  Alamat Email
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[#E8DAD3] bg-white px-4 focus-within:border-[#A77B78]">
                  <Mail size={18} className="text-[#B59B93]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="Masukkan alamat email"
                    className="h-12 w-full bg-transparent text-sm text-[#503832] outline-none placeholder:text-[#76524F]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-[#604943]">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowResetHelp((prev) => !prev)}
                    className="text-xs font-medium text-[#702C3D] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-[#E8DAD3] bg-white px-4 focus-within:border-[#A77B78]">
                  <LockKeyhole size={18} className="text-[#B59B93]" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
                    className="h-12 w-full bg-transparent text-sm text-[#503832] outline-none placeholder:text-[#76524F]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#76524F]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Verifikasi Keamanan Kode Acak 5 Karakter */}
              <div>
                <label
                  htmlFor="login-captcha"
                  className="mb-1.5 flex items-center justify-between text-sm font-medium text-[#604943]"
                >
                  <span>Kode Verifikasi</span>
                  <button
                    type="button"
                    onClick={regenerateCaptcha}
                    className="inline-flex items-center gap-1 text-xs font-normal text-[#76524F] hover:text-[#503832]"
                    title="Ganti kode verifikasi"
                  >
                    <RefreshCw size={12} /> Ganti kode
                  </button>
                </label>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-12 shrink-0 items-center gap-2 rounded-xl border border-dashed border-[#A77B78] bg-[#FBF7F5] px-4 select-none">
                    <ShieldCheck size={16} className="text-[#702C3D]" />
                    <span className="font-mono text-base font-bold tracking-[0.25em] text-[#503832]">
                      {captchaCode}
                    </span>
                  </div>
                  <input
                    id="login-captcha"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    maxLength={5}
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                    placeholder="Ketik 5 karakter"
                    className="h-12 w-full rounded-xl border border-[#E8DAD3] bg-white px-3.5 font-mono text-sm uppercase tracking-wider text-[#503832] outline-none focus:border-[#A77B78]"
                  />
                </div>
              </div>

              {showResetHelp && (
                <div className="rounded-xl border border-[#E8DAD3] bg-[#FBF7F5] p-3 text-xs leading-5 text-[#604943]">
                  Untuk keamanan akses staf, pengaturan ulang kata sandi dilakukan melalui akun{" "}
                  <strong>Super Admin</strong> atau hubungi pengelola toko Kalerose Florist.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#702C3D]/30 bg-[#FAF0F1] px-4 py-3 text-sm leading-relaxed text-[#702C3D]"
                >
                  <strong className="block font-semibold">Tidak bisa masuk</strong>
                  <span className="mt-1 block text-xs leading-5">{error}</span>
                </div>
              )}

              <button
                disabled={loading || lockoutRemaining > 0}
                type="submit"
                className="mt-2 h-12 w-full rounded-md bg-[var(--admin-burgundy)] text-sm font-semibold text-white transition hover:bg-[var(--admin-burgundy-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {lockoutRemaining > 0
                  ? `Tunggu ${lockoutRemaining} detik…`
                  : loading
                    ? "Memeriksa sesi…"
                    : "Masuk"}
              </button>
            </form>

            <p className="mt-7 text-center text-xs leading-5 text-[#76524F]">
              Akses khusus staf Kalerose yang berwenang.
              <br />
              Hubungi pengelola akun untuk mendapatkan akses.
            </p>

            <p className="mt-10 text-center text-[11px] text-[#76524F]">
              © 2026 KALEROSE Florist
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  );
}