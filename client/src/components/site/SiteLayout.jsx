import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, ShieldCheck, X } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import { getSiteContent } from "../../services/cmsService.js";
import { LEGAL_DISCLAIMER } from "../../utils/formatDate.js";
import ThemeToggle from "../common/ThemeToggle.jsx";
import InstallAppButton from "../common/InstallAppButton.jsx";

const PRIMARY_LINKS = [
  { to: "/services", label: "Find Services" },
  { to: "/careers", label: "Careers" },
  { to: "/clients", label: "Partners" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Insights" },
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

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#111111]">
      {/* Warm Cream Minimal Editorial Header matching reference screenshot */}
      <header className="sticky top-0 z-40 border-b border-[#ECE6DD] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            {site?.brand?.logoUrl ? (
              <img
                src={site.brand.logoUrl}
                alt={brandName}
                className="h-9 w-9 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#438D93] text-white">
                <ShieldCheck size={19} strokeWidth={2} />
              </span>
            )}
            <span className="text-lg font-bold tracking-tight text-[#111111]">
              {brandName}
              <span className="text-[#438D93]">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-6 lg:flex"
            aria-label="Main navigation"
          >
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-[14px] font-medium transition-colors ${
                    isActive
                      ? "text-[#438D93]"
                      : "text-[#333333] hover:text-[#111111]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Pill Auth Buttons */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ThemeToggle />
            <InstallAppButton />
            {isAuthenticated ? (
              <Link
                to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                className="inline-flex h-10 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A2A]"
              >
                {isAdmin ? "Admin Console" : "Open Workspace"}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center rounded-full border border-[#111111]/25 bg-white px-5 text-[13px] font-medium text-[#111111] transition-colors hover:border-[#111111]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A2A]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle className="h-9 w-9" />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D8D0C5] bg-white text-[#111111]"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {menuOpen && (
          <div className="border-t border-[#ECE6DD] bg-[#FAF7F2] px-4 pb-5 pt-3 lg:hidden">
            <div className="grid grid-cols-2 gap-2">
              <NavLink
                to="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#333333]"
              >
                Home
              </NavLink>
              {PRIMARY_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-white text-[#438D93]" : "text-[#333333]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/testimonials"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#333333]"
              >
                Reviews
              </NavLink>
              <NavLink
                to="/faqs"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#333333]"
              >
                FAQs
              </NavLink>
            </div>
            <div className="mt-4 space-y-2 border-t border-[#ECE6DD] pt-4">
              <InstallAppButton className="w-full text-xs" />
              <div className="flex gap-2">
                {isAuthenticated ? (
                  <Link
                    to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-full bg-[#111111] py-2.5 text-center text-xs font-medium text-white"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 rounded-full border border-[#111111]/25 bg-white py-2.5 text-center text-xs font-medium text-[#111111]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 rounded-full bg-[#111111] py-2.5 text-center text-xs font-medium text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Clean Minimal Editorial Footer */}
      <footer className="border-t border-[#E6DFD5] bg-white text-[#333333]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#438D93] text-white">
                  <ShieldCheck size={17} strokeWidth={2} />
                </span>
                <span className="text-base font-bold text-[#111111]">
                  {brandName}
                  <span className="text-[#438D93]">.</span>
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#666666]">
                Property verification, simplified. Clear OCR extraction,
                cross-document checks, and explainable risk briefs for Indian
                real estate.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                Platform
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-[#555555]">
                <li>
                  <Link to="/services" className="hover:text-[#438D93]">
                    Find Services & Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/clients" className="hover:text-[#438D93]">
                    Our Clients & Partners
                  </Link>
                </li>
                <li>
                  <Link to="/testimonials" className="hover:text-[#438D93]">
                    Testimonials & Reviews
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="hover:text-[#438D93]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                Company
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-[#555555]">
                <li>
                  <Link to="/about" className="hover:text-[#438D93]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-[#438D93]">
                    Blog & Insights
                  </Link>
                </li>
                <li>
                  <Link to="/careers" className="hover:text-[#438D93]">
                    Careers & Internships
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#438D93]">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                Contact & Legal
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-[#555555]">
                <li>{site?.contact?.email || "support@propertyguard.ai"}</li>
                <li>{site?.contact?.phone || "+91 90000 00000"}</li>
                <li className="pt-1">
                  <Link
                    to="/legal"
                    className="font-medium text-[#111111] hover:text-[#438D93]"
                  >
                    Privacy Policy & Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[#ECE6DD] pt-6">
            <p className="text-[11px] leading-relaxed text-[#777777]">
              {LEGAL_DISCLAIMER}
            </p>
            <p className="mt-3 text-[11px] text-[#888888]">
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SiteLayout;
