import { FormEvent, useEffect, useMemo, useState } from "react";
import kaleroseLogo from "../../assets/kalerose-logo-white.png";
import { adminNavigate } from "../../components/admin/AdminUI";
import { authService, type AuthUser } from "../../services/authService";

type Division = "Florist" | "Admin WA" | "Event Planner" | "Content Creator";

type AdminAccount = {
  id: string;
  name: string;
  division: string;
  role: "admin" | "superadmin";
  email: string;
  created: string;
};

type AccountsManagePageProps = {
  onLogout?: () => void;
};

const divisions: Division[] = ["Florist", "Admin WA", "Event Planner", "Content Creator"];

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() || "")
    .slice(0, 2)
    .join("");
}

function formatCreatedDate(dateStr?: string) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapUserToAccount(user: AuthUser): AdminAccount {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    division:
      user.division || (user.role === "superadmin" ? "Super Admin" : "Florist"),
    email: user.email,
    created: formatCreatedDate(user.created_at),
  };
}

function getLoggedInUser(): AuthUser | null {
  const raw = window.sessionStorage.getItem("kalerose-user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export default function AccountsManagePage({
  onLogout = () => adminNavigate("/admin/login"),
}: AccountsManagePageProps) {
  const currentUser = useMemo(() => getLoggedInUser(), []);
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [modalError, setModalError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | Division>("All");
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    name: "",
    division: "" as Division | "",
    email: "",
    password: "",
  });

  async function loadAdmins() {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const users = await authService.getAdmins();
      setAdmins(users.map(mapUserToAccount));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat daftar akun admin.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAdmins();
  }, []);

  const filteredAdmins = useMemo(() => {
    const term = search.toLowerCase().trim();
    return admins.filter(
      (admin) =>
        (filter === "All" || admin.division === filter) &&
        (!term ||
          admin.name.toLowerCase().includes(term) ||
          admin.email.toLowerCase().includes(term)),
    );
  }, [admins, filter, search]);

  function flash(message: string, duration = 4500) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), duration);
  }

  function closeModal() {
    setModalOpen(false);
    setShowPassword(false);
    setModalError("");
  }

  function generatePassword() {
    setForm({ ...form, password: `Kale!${Math.random().toString(36).slice(2, 8)}9` });
    setShowPassword(true);
  }

  async function createAdmin(event: FormEvent) {
    event.preventDefault();
    setModalError("");
    setIsSubmitting(true);

    try {
      const created = await authService.createAdmin({
        name: form.name.trim(),
        division: form.division,
        email: form.email.trim(),
        password: form.password,
      });

      setAdmins((prev) => [mapUserToAccount(created), ...prev]);
      const createdName = created.name;
      setForm({ name: "", division: "", email: "", password: "" });
      closeModal();
      flash(`Account created for ${createdName}`);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal membuat akun admin.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(admin: AdminAccount) {
    try {
      const res = await authService.resetAdminPassword(admin.id);
      flash(
        `Password ${admin.name} direset ke: ${res.temporaryPassword}`,
        8000,
      );
    } catch (err) {
      flash(
        err instanceof Error ? err.message : "Gagal mereset password.",
      );
    }
  }

  async function handleDeleteAdmin(admin: AdminAccount) {
    const confirmed = window.confirm(
      `Hapus akun ${admin.name} (${admin.email})?`,
    );
    if (!confirmed) return;

    try {
      await authService.deleteAdmin(admin.id);
      setAdmins((prev) => prev.filter((item) => item.id !== admin.id));
      flash(`${admin.name} was removed`);
    } catch (err) {
      flash(
        err instanceof Error ? err.message : "Gagal menghapus akun admin.",
      );
    }
  }

  const displayName = currentUser?.name || "Amelia Rose";

  return (
    <div className="min-h-screen bg-[#F9F5F0] text-black">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col bg-[#1A3C34] px-5 py-7 text-[#FCF8F0] transition-transform duration-200 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-center border-b border-white/12 px-2 pb-5">
          <img
            src={kaleroseLogo}
            alt="Kalerose Florist"
            className="h-auto w-[184px] object-contain"
          />
        </div>

        <div className="mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9EB1AA]">
          Super Admin Menu
        </div>
        <nav className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex w-full items-center gap-3 rounded-md bg-white/10 px-4 py-3.5 text-left text-sm font-medium text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Admin Accounts
          </button>

          <button
            type="button"
            onClick={() => adminNavigate("/admin/dashboard")}
            className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-left text-sm font-medium text-[#D8DFDC] transition hover:bg-white/5 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
            Staff Dashboard
          </button>
        </nav>

        <div className="mt-auto">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 border-t border-white/12 px-3 py-5 text-sm text-[#D8DFDC] transition hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5M21 12H9" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-[264px]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DED8D0] bg-white px-5 py-6 sm:px-10 sm:py-7">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="mt-1 flex h-10 w-10 items-center justify-center rounded-md border border-[#DED8D0] text-[#1A3C34] lg:hidden"
              aria-label="Open menu"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B766F]">
                Super Admin / Accounts
              </div>
              <h1 className="font-serif text-[24px] leading-tight tracking-[-0.03em] sm:text-[31px]">
                Manage Admin Accounts
              </h1>
              <p className="mt-1.5 text-sm text-[#696663]">
                Create and manage staff access for Kalerose operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#FCFAF7] px-3 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1A3C34] text-xs font-bold text-white">
              {initials(displayName)}
            </div>
            <div>
              <div className="text-sm font-semibold">{displayName}</div>
              <div className="mt-0.5 text-[11px] text-[#77736F]">Super Admin</div>
            </div>
          </div>
        </header>

        <div className="px-5 py-6 sm:px-10 sm:py-8">
          <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-[#E5E7EB] p-5 md:flex-row md:items-center">
              <div className="relative min-w-0 flex-1">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#7A7875]"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#D8D4CE] bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-[#96928D] focus:border-[#1A3C34]"
                  placeholder="Search by staff name or email..."
                  aria-label="Search staff"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 sm:flex-initial">
                  <select
                    id="division"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as "All" | Division)}
                    className="h-11 w-full min-w-44 appearance-none rounded-md border border-[#D8D4CE] bg-white px-4 pr-10 text-sm outline-none focus:border-[#1A3C34]"
                    aria-label="Filter by division"
                  >
                    <option value="All">All divisions</option>
                    {divisions.map((division) => (
                      <option key={division} value={division}>
                        {division}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#696663]"
                  >
                    <path d="m8 10 4 4 4-4" />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#6B1D2F] px-5 text-sm font-semibold text-white transition hover:bg-[#571625] focus:outline-none focus:ring-2 focus:ring-[#6B1D2F]/30 focus:ring-offset-2"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Create Admin Account
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="border-b border-[#E5B4BC] bg-[#FAF0F1] px-6 py-3 text-sm text-[#6B1D2F]">
                {errorMessage}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#DED8D0] bg-[#FCFAF7] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E6A66]">
                    <th className="px-6 py-4">Staff Name</th>
                    <th className="px-5 py-4">Division / Role</th>
                    <th className="px-5 py-4">Email Address</th>
                    <th className="px-5 py-4">Created Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE8E2]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-14 text-center text-sm text-[#77736F]">
                        Loading admin accounts...
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredAdmins.map((admin) => {
                        const isSelf = currentUser?.id === admin.id;
                        return (
                          <tr key={admin.id} className="group transition hover:bg-[#FCFAF7]">
                            <td className="px-6 py-[18px]">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8EFEB] text-[11px] font-bold text-[#1A3C34]">
                                  {initials(admin.name)}
                                </div>
                                <span className="text-sm font-semibold">{admin.name}</span>
                              </div>
                            </td>
                            <td className="px-5 py-[18px]">
                              <span className="inline-flex rounded border border-[#D6DED9] bg-[#F2F6F3] px-2.5 py-1 text-[11px] font-medium text-[#31564B]">
                                {admin.division}
                              </span>
                            </td>
                            <td className="px-5 py-[18px] text-sm text-[#55524F]">{admin.email}</td>
                            <td className="px-5 py-[18px] text-sm text-[#77736F]">{admin.created}</td>
                            <td className="px-6 py-[18px]">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleResetPassword(admin)}
                                  className="h-9 rounded-md border border-[#BFB9B2] px-3.5 text-xs font-semibold text-[#343230] transition hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                                >
                                  Reset Password
                                </button>
                                <button
                                  type="button"
                                  disabled={isSelf}
                                  onClick={() => handleDeleteAdmin(admin)}
                                  className="flex h-9 w-9 items-center justify-center rounded-md border border-[#D9D3CC] text-[#6B1D2F] transition hover:border-[#6B1D2F] hover:bg-[#FAF0F1] disabled:cursor-not-allowed disabled:opacity-40"
                                  aria-label={`Delete ${admin.name}`}
                                  title={isSelf ? "Tidak bisa menghapus akun sendiri" : `Delete ${admin.name}`}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredAdmins.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-14 text-center text-sm text-[#77736F]">
                            No admin accounts match your search.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#E8E3DC] px-6 py-3.5 text-xs text-[#77736F]">
              Showing <span className="font-semibold text-black">{filteredAdmins.length}</span> of{" "}
              <span className="font-semibold text-black">{admins.length}</span> admin accounts
            </div>
          </section>
        </div>
      </main>

      {/* Toast Notice */}
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg border border-[#C8D4CE] bg-white px-4 py-3 text-sm shadow-[0_8px_30px_rgba(20,42,35,0.1)]">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1A3C34] text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-3 w-3">
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
          {notice}
        </div>
      )}

      {/* Create Account Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#10231F]/55 p-4 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="w-full max-w-[550px] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_24px_70px_rgba(14,37,31,0.18)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="flex items-start justify-between border-b border-[#E5E0D9] px-6 py-5 sm:px-7 sm:py-6">
              <div>
                <h2 id="modal-title" className="font-serif text-[22px] tracking-[-0.025em] sm:text-[24px]">
                  Create New Admin Account
                </h2>
                <p className="mt-1.5 text-sm text-[#77736F]">
                  Set up secure access for a Kalerose staff member.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md text-[#68645F] transition hover:bg-[#F3F0EB] hover:text-black"
                aria-label="Close modal"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={createAdmin}>
              <div className="space-y-5 px-6 py-5 sm:px-7 sm:py-6">
                {modalError && (
                  <div className="rounded-md border border-[#E5B4BC] bg-[#FAF0F1] px-3.5 py-2.5 text-xs text-[#6B1D2F]">
                    {modalError}
                  </div>
                )}

                <div>
                  <label htmlFor="full-name" className="mb-2 block text-xs font-semibold">
                    Full Name
                  </label>
                  <input
                    id="full-name"
                    autoFocus
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-11 w-full rounded-md border border-[#CFC9C2] px-3.5 text-sm outline-none placeholder:text-[#A09C97] focus:border-[#1A3C34]"
                    placeholder="e.g. Isabelle Morgan"
                  />
                </div>
                <div>
                  <label htmlFor="staff-division" className="mb-2 block text-xs font-semibold">
                    Staff Division
                  </label>
                  <div className="relative">
                    <select
                      id="staff-division"
                      required
                      value={form.division}
                      onChange={(e) => setForm({ ...form, division: e.target.value as Division })}
                      className="h-11 w-full appearance-none rounded-md border border-[#CFC9C2] bg-white px-3.5 pr-10 text-sm outline-none focus:border-[#1A3C34]"
                    >
                      <option value="" disabled>
                        Select a staff division
                      </option>
                      {divisions.map((division) => (
                        <option key={division} value={division}>
                          {division}
                        </option>
                      ))}
                    </select>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#696663]"
                    >
                      <path d="m8 10 4 4 4-4" />
                    </svg>
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="mb-2 block text-xs font-semibold">
                    Email Address
                  </label>
                  <input
                    id="email"
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-11 w-full rounded-md border border-[#CFC9C2] px-3.5 text-sm outline-none placeholder:text-[#A09C97] focus:border-[#1A3C34]"
                    placeholder="name@kalerose.com"
                  />
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="password" className="text-xs font-semibold">
                      Temporary Password
                    </label>
                    <button
                      type="button"
                      onClick={generatePassword}
                      className="text-xs font-semibold text-[#6B1D2F] underline decoration-[#6B1D2F]/30 underline-offset-4 hover:decoration-[#6B1D2F]"
                    >
                      Generate Password
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      required
                      minLength={8}
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="h-11 w-full rounded-md border border-[#CFC9C2] px-3.5 pr-11 text-sm outline-none placeholder:text-[#A09C97] focus:border-[#1A3C34]"
                      placeholder="Minimum 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#77736F] hover:text-black"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]">
                          <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.1A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2 2.8M6.6 6.6C3.5 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4.1-.9" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-[18px] w-[18px]">
                          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-[#85817C]">
                    The staff member will be prompted to change this on first login.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3 border-t border-[#E5E0D9] bg-[#FCFAF7] px-6 py-4 sm:px-7 sm:py-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-10 rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#514E4B] transition hover:bg-[#F0ECE6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-10 rounded-md bg-[#6B1D2F] px-5 text-sm font-semibold text-white transition hover:bg-[#571625] disabled:opacity-50"
                >
                  {isSubmitting ? "Creating..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}