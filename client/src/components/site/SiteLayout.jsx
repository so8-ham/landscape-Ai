import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ArrowRight,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { getSiteContent } from "../../services/cmsService.js";
import { LEGAL_DISCLAIMER } from "../../utils/formatDate.js";

const PRIMARY_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/blog", label: "Insights" },
  { to: "/clients", label: "Partners" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

export const useSiteContent = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSiteContent()
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {
        // graceful fallback handled by each page
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { content, loading };
};

const SiteLayout = ({ children, content: externalContent }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { content: fetchedContent } = useSiteContent();
  const site = externalContent || fetchedContent;

  const brandName = site?.brand?.name || "PropertyGuard AI";
  const brandTagline = site?.brand?.tagline || "Verify Before You Invest.";

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Authoritative Midnight Navy Top Bar inspired by mylegalteam.cv */}
      <header className="sticky top-0 z-40 border-b border-[#1E3354] bg-[#0B1E3B] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            {site?.brand?.logoUrl ? (
              <img
                src={site.brand.logoUrl}
                alt={brandName}
                className="h-8 w-8 rounded-md object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white">
                <ShieldCheck size={17} strokeWidth={1.85} />
              </span>
            )}
            <div className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight text-white">
                {brandName}
              </span>
              <span className="hidden text-[10px] text-[#94A3B8] sm:block">
                {brandTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-[#CBD5E1] hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Auth Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <Link
                to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                <span>{isAdmin ? "Admin Console" : "Open Workspace"}</span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:bg-white/10 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[38px] items-center rounded-md bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white lg:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Nav Menu */}
        {menuOpen && (
          <div className="border-t border-white/10 bg-[#0B1E3B] px-4 pb-4 pt-2 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {PRIMARY_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-white/15 text-white" : "text-[#CBD5E1]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/testimonials"
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#CBD5E1]"
              >
                Reviews
              </NavLink>
              <NavLink
                to="/faqs"
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[#CBD5E1]"
              >
                FAQs
              </NavLink>
            </div>
            <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
              {isAuthenticated ? (
                <Link
                  to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-md bg-[#0F766E] py-2 text-center text-xs font-semibold text-white"
                >
                  Open Workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-md border border-white/20 py-2 text-center text-xs font-medium text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-md bg-[#0F766E] py-2 text-center text-xs font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Multi-Column Legal-Tech Footer */}
      <footer className="border-t border-[#1E3354] bg-[#0B1E3B] text-[#CBD5E1]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5 text-white">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E]">
                  <ShieldCheck size={17} strokeWidth={1.85} />
                </span>
                <span className="text-sm font-semibold">{brandName}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                {brandTagline} Structured preliminary verification for Indian
                property documents, land records, and legal teams.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link to="/services" className="hover:text-white">
                    Services & Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/clients" className="hover:text-white">
                    Clients & Partners
                  </Link>
                </li>
                <li>
                  <Link to="/testimonials" className="hover:text-white">
                    Testimonials & Reviews
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="hover:text-white">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Company
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link to="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white">
                    Blog & Insights
                  </Link>
                </li>
                <li>
                  <Link to="/careers" className="hover:text-white">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                Contact & Legal
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#94A3B8]">
                <li>{site?.contact?.email || "support@propertyguard.ai"}</li>
                <li>{site?.contact?.phone || "+91 90000 00000"}</li>
                <li className="pt-1">
                  <Link to="/legal" className="text-[#CBD5E1] hover:text-white">
                    Privacy Policy & Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6">
            <p className="text-[11px] leading-relaxed text-[#94A3B8]">
              {LEGAL_DISCLAIMER}
            </p>
            <p className="mt-3 text-[11px] text-[#64748B]">
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SiteLayout;
