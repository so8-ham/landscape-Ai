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
      <div className="flex h-16 items-center justify-between border-b border-[#ECE6DD] px-5">
        <Link
          to="/dashboard"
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
            <span className="block text-[10px] font-medium uppercase tracking-wider text-[#666666]">
              Due Diligence
            </span>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-full p-1.5 text-[#666666] hover:bg-[#FAF7F2] hover:text-[#111111] lg:hidden"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>

      <nav className="space-y-1 px-3 py-4" aria-label="Workspace navigation">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
          Workspace
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/properties"}
            onClick={onClose}
            className={({ isActive }) =>
              `flex min-h-[40px] items-center gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#111111] text-white"
                  : "text-[#444444] hover:bg-[#FAF7F2] hover:text-[#111111]"
              }`
            }
          >
            <Icon size={16} strokeWidth={1.7} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>

    <div className="border-t border-[#ECE6DD] p-4">
      <div className="rounded-2xl border border-[#ECE6DD] bg-[#FAF7F2] p-3.5">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#111111]">
          <Scale size={13} strokeWidth={1.8} className="text-[#438D93]" />
          <span>Decision-Support Tool</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#666666]">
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
