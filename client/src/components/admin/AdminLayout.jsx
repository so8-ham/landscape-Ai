import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Building2,
  Cpu,
  FileBarChart,
  FileText,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { adminLogoutApi } from "../../services/adminService.js";
import ThemeToggle from "../common/ThemeToggle.jsx";

const ADMIN_NAV_GROUPS = [
  {
    title: "Overview",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/cms", label: "Website CMS", icon: Globe },
    ],
  },
  {
    title: "Management",
    items: [
      { to: "/admin/users", label: "User Management", icon: Users },
      { to: "/admin/properties", label: "Property Management", icon: Building2 },
      { to: "/admin/documents", label: "Document Management", icon: FileText },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { to: "/admin/analyses", label: "AI Analysis & Processing", icon: Cpu },
      {
        to: "/admin/findings",
        label: "Findings & Risk",
        icon: AlertTriangle,
      },
      { to: "/admin/reports", label: "Reports Management", icon: FileBarChart },
    ],
  },
  {
    title: "Platform",
    items: [
      { to: "/admin/system", label: "System Monitoring", icon: Activity },
      { to: "/admin/activity-logs", label: "Activity Logs", icon: History },
      { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

const ALL_ADMIN_NAV = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

const getAdminPageTitle = (pathname) => {
  const found = ALL_ADMIN_NAV.find((item) => pathname.startsWith(item.to));
  return found ? found.label : "Admin Console";
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const SidebarBody = ({ user, onClose, onLogout }) => (
  <div className="flex h-full flex-col justify-between bg-white">
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Brand Header */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#F0EAE2] px-5">
        <Link
          to="/admin/dashboard"
          onClick={onClose}
          className="flex items-center gap-3 text-[#111111]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#111111] text-white shadow-sm">
            <ShieldCheck size={19} strokeWidth={2} className="text-[#72B7BD]" />
          </span>
          <div className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight">
              PropertyGuard<span className="text-[#438D93]">.</span>
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-[#438D93]">
              Admin Console
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sidebar"
            className="rounded-full border border-[#E6DFD5] p-1.5 text-[#555555] hover:bg-[#FAF7F2] lg:hidden"
          >
            <X size={17} strokeWidth={1.7} />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-3.5 py-5"
        aria-label="Admin navigation"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-[#9A9287]">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex min-h-[42px] items-center gap-3 rounded-2xl px-2.5 py-1.5 text-[13px] font-medium transition-all ${
                      isActive
                        ? "bg-[#111111] text-white shadow-sm"
                        : "text-[#444444] hover:bg-[#FAF7F2] hover:text-[#111111]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? "bg-white/15 text-[#72B7BD]"
                            : "bg-[#FAF7F2] text-[#438D93] group-hover:bg-[#EAF4F4]"
                        }`}
                      >
                        <Icon size={15} strokeWidth={1.8} />
                      </span>
                      <span className="truncate">{label}</span>
                      {isActive && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#72B7BD]" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>

    {/* Bottom Profile Card + Logout */}
    <div className="border-t border-[#F0EAE2] p-3.5">
      <div className="rounded-2xl border border-[#E6DFD5] bg-[#FAF7F2] p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
            {getInitials(user?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-[#111111]">
              {user?.name || "Administrator"}
            </p>
            <p className="font-mono-id text-[10px] font-semibold uppercase tracking-wide text-[#438D93]">
              {user?.role || "ADMIN"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-full border border-[#FECACA] bg-white text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2]"
        >
          <LogOut size={14} strokeWidth={1.8} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  </div>
);

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await adminLogoutApi();
    } catch {
      // ignore if token already expired
    }
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#FAF7F2] text-[#111111]">
      <aside className="hidden w-[272px] shrink-0 border-r border-[#E6DFD5] bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarBody user={user} onLogout={handleLogout} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[272px] border-r border-[#E6DFD5] bg-white">
            <SidebarBody
              user={user}
              onClose={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ECE6DD] bg-[#FAF7F2]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#111111] lg:hidden"
            >
              <Menu size={18} strokeWidth={1.6} />
            </button>
            <h1 className="text-sm font-bold text-[#111111] sm:text-base">
              {getAdminPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/"
              className="hidden rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#555555] transition-colors hover:border-[#111111] hover:text-[#111111] md:inline-block"
            >
              Live Website
            </Link>
            <Link
              to="/dashboard"
              className="hidden rounded-full border border-[#438D93] bg-[#EAF4F4] px-3.5 py-1.5 text-xs font-semibold text-[#438D93] transition-colors hover:bg-[#D9ECEE] sm:inline-block"
            >
              User Workspace
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-[#E6DFD5] bg-white px-3 py-1">
              <span className="font-mono-id rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-bold text-white">
                {user?.role}
              </span>
              <span className="hidden max-w-[130px] truncate text-xs font-semibold text-[#111111] sm:inline">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
