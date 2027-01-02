import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  KeyRound,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { changeUserPassword } from "../../services/authService.js";
import { TOKEN_STORAGE_KEY } from "../../services/api.js";
import { extractErrorMessage } from "../../utils/formatDate.js";
import { InlineSpinner } from "./Loader.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import InstallAppButton from "./InstallAppButton.jsx";

const getRouteTitle = (pathname) => {
  if (pathname === "/dashboard") return "Overview";
  if (pathname === "/properties") return "Properties";
  if (pathname === "/properties/new") return "Add Property";
  if (pathname.includes("/upload")) return "Upload Documents";
  if (pathname.startsWith("/properties/")) return "Property Dossier";
  if (pathname.startsWith("/analyses/")) return "Due Diligence Analysis";
  if (pathname.startsWith("/reports/")) return "Due Diligence Report";
  return "Workspace";
};

const Navbar = ({ onOpenSidebar }) => {
  const { user, logout, updateProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountModal, setAccountModal] = useState(null); // "profile" | "password" | null
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    accountType: "INDIVIDUAL",
    businessName: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openProfileModal = () => {
    setProfileForm({
      name: user?.name || "",
      phone: user?.phone || "",
      accountType: user?.accountType || "INDIVIDUAL",
      businessName: user?.businessName || "",
    });
    setFeedback({ type: "", text: "" });
    setMenuOpen(false);
    setAccountModal("profile");
  };

  const openPasswordModal = () => {
    setPasswordForm({ currentPassword: "", newPassword: "" });
    setFeedback({ type: "", text: "" });
    setMenuOpen(false);
    setAccountModal("password");
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await updateProfile(profileForm);
      setFeedback({ type: "success", text: "Profile updated." });
    } catch (err) {
      setFeedback({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const data = await changeUserPassword(passwordForm);
      if (data?.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      }
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setFeedback({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setFeedback({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ECE6DD] bg-[#FAF7F2]/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#111111] lg:hidden"
          >
            <Menu size={19} strokeWidth={1.6} />
          </button>
          <h1 className="text-sm font-bold text-[#111111] sm:text-base">
            {getRouteTitle(location.pathname)}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <InstallAppButton className="hidden md:inline-flex" />
          {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
            <Link
              to="/admin/dashboard"
              className="hidden items-center gap-1.5 rounded-full border border-[#438D93] bg-[#EAF4F4] px-3.5 py-1.5 text-xs font-semibold text-[#438D93] hover:bg-[#D9ECEE] sm:inline-flex"
            >
              <ShieldCheck size={14} strokeWidth={1.7} />
              <span>Admin Console</span>
            </Link>
          )}
          <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex min-h-[40px] items-center gap-2 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-sm text-[#111111] hover:border-[#111111]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
            <span className="hidden max-w-[140px] truncate font-medium sm:inline">
              {user?.name}
            </span>
            <ChevronDown size={15} strokeWidth={1.5} className="text-[#64748B]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E6DFD5] bg-white py-2 shadow-lg">
              <div className="border-b border-[#F0EAE2] px-4 py-2.5">
                <p className="truncate text-xs font-bold text-[#111111]">
                  {user?.name}
                </p>
                <p className="truncate text-[11px] text-[#666666]">
                  {user?.email}
                </p>
              </div>
              <button
                type="button"
                onClick={openProfileModal}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-[#333333] hover:bg-[#FAF7F2]"
              >
                <UserIcon size={14} strokeWidth={1.7} className="text-[#438D93]" />
                <span>Profile Settings</span>
              </button>
              <button
                type="button"
                onClick={openPasswordModal}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-medium text-[#333333] hover:bg-[#FAF7F2]"
              >
                <KeyRound size={14} strokeWidth={1.7} className="text-[#438D93]" />
                <span>Change Password</span>
              </button>
              {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-[#438D93] hover:bg-[#EAF4F4]"
                >
                  <ShieldCheck size={14} strokeWidth={1.7} />
                  <span>Admin Console</span>
                </Link>
              )}
              <div className="my-1.5 border-t border-[#F0EAE2]" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <LogOut size={14} strokeWidth={1.7} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
          </div>
        </div>
      </header>

      {accountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#F0EAE2] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
                  {accountModal === "profile" ? (
                    <UserIcon size={18} strokeWidth={1.8} />
                  ) : (
                    <KeyRound size={18} strokeWidth={1.8} />
                  )}
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#111111]">
                    {accountModal === "profile"
                      ? "Profile Settings"
                      : "Change Password"}
                  </h2>
                  <p className="text-xs text-[#666666]">
                    {accountModal === "profile"
                      ? "Update your personal or business details."
                      : "Choose a strong new password (6+ characters)."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountModal(null)}
                aria-label="Close modal"
                className="rounded-full border border-[#E6DFD5] p-1.5 text-[#666666] transition-colors hover:border-[#111111] hover:text-[#111111]"
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </div>

            {feedback.text && (
              <div
                className={`mb-4 rounded-2xl border px-4 py-3 text-xs font-medium ${
                  feedback.type === "success"
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]"
                }`}
              >
                {feedback.text}
              </div>
            )}

            {accountModal === "profile" ? (
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    placeholder="+91 9876543210"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Account Type
                  </label>
                  <select
                    value={profileForm.accountType}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        accountType: e.target.value,
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                  >
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="BUSINESS">Business / Consultancy</option>
                  </select>
                </div>
                {profileForm.accountType === "BUSINESS" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                      Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.businessName}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          businessName: e.target.value,
                        })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setAccountModal(null)}
                    className="h-11 rounded-full border border-[#D8D0C5] bg-white px-5 text-xs font-medium text-[#444444] transition-colors hover:border-[#111111] hover:text-[#111111]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
                  >
                    {saving && <InlineSpinner size={14} />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handlePasswordSave} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Enter current password"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#333333]">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder="Minimum 6 characters"
                    className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2 text-sm text-[#111111] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setAccountModal(null)}
                    className="h-11 rounded-full border border-[#D8D0C5] bg-white px-5 text-xs font-medium text-[#444444] transition-colors hover:border-[#111111] hover:text-[#111111]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
                  >
                    {saving && <InlineSpinner size={14} />}
                    <span>Update Password</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
