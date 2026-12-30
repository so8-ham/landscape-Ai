import { NavLink, Link } from "react-router-dom";
import {
  Building2,
  CreditCard,
  FolderPlus,
  LayoutDashboard,
  MailCheck,
  Scale,
  ShieldCheck,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/properties", label: "Properties", icon: Building2 },
  { to: "/properties/new", label: "Add Property", icon: FolderPlus },
  { to: "/billing", label: "Billing & Plans", icon: CreditCard },
  { to: "/verify-email", label: "Verify Email", icon: MailCheck },
];

const SidebarContent = ({ onClose }) => (
  <div className="flex h-full flex-col justify-between bg-white">
    <div>
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-5">
        <Link
          to="/dashboard"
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
            <span className="block text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
              Due Diligence
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <nav className="space-y-1 px-3 py-4" aria-label="Workspace navigation">
        <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/properties"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-[40px] items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#F0FDFA] text-[#0F766E]"
                  : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`
            }
          >
            <Icon size={17} strokeWidth={1.6} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="border-t border-[#E5E7EB] p-4">
      <div className="rounded-md border border-[#E5E7EB] bg-[#F7F7F5] p-3">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#334155]">
          <Scale size={13} strokeWidth={1.75} className="text-[#0F766E]" />
          <span>Decision-Support Tool</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#64748B]">
          Automated checks highlight potential discrepancies only. Always verify
          originals with a property-law advocate.
        </p>
      </div>
    </div>
  </div>
);

const Sidebar = ({ mobileOpen, onClose }) => {
  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="no-print hidden w-60 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/35"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#E5E7EB] bg-white">
            <SidebarContent onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
