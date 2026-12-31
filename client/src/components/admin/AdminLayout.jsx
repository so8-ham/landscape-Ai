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
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E5E7EB] px-5">
        <Link
          to="/admin/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 text-[#0F172A]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white">
            <ShieldCheck size={17} strokeWidth={1.75} />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              PropertyGuard
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#0F766E]">
              Admin Console
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sidebar"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <nav
        className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3"
        aria-label="Admin navigation"
      >
        {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-[38px] items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#F0FDFA] text-[#0F766E]"
                  : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.6} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="border-t border-[#E5E7EB] p-3">
      <button
        type="button"
        onClick={onLogout}
        className="flex min-h-[38px] w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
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
    <div className="flex min-h-screen bg-[#F7F7F5] text-[#0F172A]">
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarBody onLogout={handleLogout} />
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#E5E7EB] bg-white">
            <SidebarBody
              onClose={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] lg:hidden"
            >
              <Menu size={19} strokeWidth={1.6} />
            </button>
            <h1 className="text-sm font-semibold text-[#0F172A] sm:text-base">
              {getAdminPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="hidden rounded-md border border-[#E5E7EB] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] sm:inline-block"
            >
              User Workspace
            </Link>
            <div className="flex items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1">
              <span className="font-mono-id rounded bg-[#F0FDFA] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                {user?.role}
              </span>
              <span className="hidden max-w-[140px] truncate text-xs font-medium text-[#0F172A] sm:inline">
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
