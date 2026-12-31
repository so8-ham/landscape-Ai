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

const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/cms", label: "Website CMS", icon: Globe },
  { to: "/admin/users", label: "User Management", icon: Users },
  { to: "/admin/properties", label: "Property Management", icon: Building2 },
  { to: "/admin/documents", label: "Document Management", icon: FileText },
  { to: "/admin/analyses", label: "AI Analysis & Processing", icon: Cpu },
  {
    to: "/admin/findings",
    label: "Findings & Risk Monitoring",
    icon: AlertTriangle,
  },
  { to: "/admin/reports", label: "Reports Management", icon: FileBarChart },
  { to: "/admin/system", label: "System Monitoring", icon: Activity },
  { to: "/admin/activity-logs", label: "Activity Logs", icon: History },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const getAdminPageTitle = (pathname) => {
  const found = ADMIN_NAV.find((item) => pathname.startsWith(item.to));
  return found ? found.label : "Admin Console";
};

const SidebarBody = ({ onClose, onLogout }) => (
  <div className="flex h-full flex-col justify-between bg-white">
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#ECE6DD] px-5">
        <Link
          to="/admin/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 text-[#111111]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#438D93] text-white">
            <ShieldCheck size={17} strokeWidth={2} />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight">
              PropertyGuard<span className="text-[#438D93]">.</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#438D93]">
              Admin Console
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sidebar"
            className="rounded-full p-1.5 text-[#666666] hover:bg-[#FAF7F2] lg:hidden"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-3"
        aria-label="Admin navigation"
      >
        {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-[38px] items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#111111] text-white"
                  : "text-[#444444] hover:bg-[#FAF7F2] hover:text-[#111111]"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.6} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="border-t border-[#ECE6DD] p-3">
      <button
        type="button"
        onClick={onLogout}
        className="flex min-h-[38px] w-full items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
      >
        <LogOut size={16} strokeWidth={1.6} />
        <span>Logout</span>
      </button>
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
      <aside className="hidden w-64 shrink-0 border-r border-[#ECE6DD] bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarBody onLogout={handleLogout} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#ECE6DD] bg-white">
            <SidebarBody
              onClose={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ECE6DD] bg-[#FAF7F2]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#111111] lg:hidden"
            >
              <Menu size={18} strokeWidth={1.6} />
            </button>
            <h1 className="text-sm font-bold text-[#111111] sm:text-base">
              {getAdminPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="hidden rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#444444] hover:border-[#111111] hover:text-[#111111] sm:inline-block"
            >
              User Workspace
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-[#E6DFD5] bg-white px-3 py-1">
              <span className="font-mono-id rounded-full bg-[#EAF4F4] px-2 py-0.5 text-[10px] font-bold text-[#438D93]">
                {user?.role}
              </span>
              <span className="hidden max-w-[140px] truncate text-xs font-semibold text-[#111111] sm:inline">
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
