import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  FileSearch,
  Scale,
  ShieldCheck,
  Star,
} from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { content } = useSiteContent();

  const home = content?.home || {};
  const services = content?.services || [];
  const clients = content?.clients || [];
  const testimonials = content?.testimonials || [];
  const faqs = content?.faqs || [];

  return (
    <SiteLayout content={content}>
      {/* Hero Section — Authoritative Legal-Tech Marketplace (mylegalteam.cv style) */}
      <section className="border-b border-[#1E3354] bg-[#0B1E3B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-[#99F6E4]">
                <ShieldCheck size={14} />
                <span>
                  {home.heroBadge || "AI-Powered Property Due Diligence Platform"}
                </span>
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                {home.heroTitle ||
                  "Clear Property Insights Before You Sign Any Deed"}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#CBD5E1]">
                {home.heroSubtitle ||
                  "Structured OCR extraction, cross-document verification, and explainable risk briefs for Indian real-estate records—built for buyers, law firms, and investors."}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#0F766E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
                >
                  <span>
                    {isAuthenticated
                      ? "Open Workspace"
                      : home.primaryCtaText || "Start Property Audit"}
                  </span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                >
                  <span>{home.secondaryCtaText || "Explore Services"}</span>
                </Link>
              </div>
            </div>

            {/* Structured Dossier Preview Card */}
            <div className="lg:col-span-5">
              {home.heroImageUrl ? (
                <img
                  src={home.heroImageUrl}
                  alt="PropertyGuard AI"
                  className="w-full rounded-xl border border-white/15 object-cover shadow-2xl"
                />
              ) : (
                <div className="rounded-xl border border-white/15 bg-white p-6 text-[#0F172A] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                    <div>
                      <span className="font-mono-id text-[11px] text-[#64748B]">
                        VERIFIED DOSSIER PREVIEW
                      </span>
                      <h2 className="mt-0.5 text-sm font-bold text-[#0B1E3B]">
                        Plot 14, Bidhannagar Sector V
                      </h2>
                    </div>
                    <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-semibold text-[#DC2626] tabular-nums">
                      45 / 100 HIGH
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0B1E3B]">
                          Property Area Discrepancy
                        </span>
                        <span className="font-mono-id font-semibold text-[#DC2626]">
                          +20 pts
                        </span>
                      </div>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="rounded border border-[#E5E7EB] bg-white p-2">
                          <span className="block text-[#64748B]">Sale Deed (p. 2)</span>
                          <span className="font-mono-id font-semibold text-[#0F172A]">
                            2,400 Sq. Ft
                          </span>
                        </div>
                        <div className="rounded border border-[#FECACA] bg-[#FEF2F2] p-2">
                          <span className="block text-[#991B1B]">EC Record (p. 1)</span>
                          <span className="font-mono-id font-semibold text-[#991B1B]">
                            2,800 Sq. Ft
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 font-medium text-[#15803D]">
                        <CheckCircle2 size={15} />
                        Survey Number Normalized (104/2)
                      </span>
                      <span className="font-mono-id text-[11px] text-[#15803D]">
                        Matched
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Trust Stats Bar */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 lg:grid-cols-4">
            {(
              home.stats || [
                { label: "Document Types Supported", value: "12+" },
                { label: "Indian States Covered", value: "28+" },
                { label: "Explainable Risk Factors", value: "10" },
                { label: "Avg. Initial Audit Time", value: "< 2 min" },
              ]
            ).map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-white tabular-nums sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Our Vision
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#0B1E3B] sm:text-3xl">
              {home.visionTitle ||
                "Transparent Real-Estate Verification Across India"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
              {home.visionText}
            </p>
          </div>
        </div>
      </section>

      {/* Key Offerings / Services Discovery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Structured Legal-Tech Solutions
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#0B1E3B]">
              Services & Verification Packages
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B1E3B] hover:text-[#0F766E]"
          >
            <span>View all services</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {services.slice(0, 3).map((service) => (
            <div
              key={service.title}
              className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 transition-shadow hover:shadow-md"
            >
              <span className="w-fit rounded bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A]">
                {service.category}
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#0B1E3B]">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {service.description}
              </p>
              <p className="mt-4 text-lg font-bold text-[#0F766E] tabular-nums">
                {service.priceLabel}
              </p>
              <ul className="mt-4 flex-1 space-y-2 border-t border-[#F1F5F9] pt-4 text-xs text-[#334155]">
                {(service.features || []).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-[#0F766E]"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/billing"
                className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142D54]"
              >
                <span>Select Package</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* USPs Section */}
      <section className="border-y border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Why PropertyGuard AI
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#0B1E3B]">
              Built for Accuracy, Evidence, and Speed
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(home.usps || []).map((usp, idx) => (
              <div
                key={usp.title}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5"
              >
                <span className="font-mono-id text-xs font-bold text-[#0F766E]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-[#0B1E3B]">
                  {usp.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  {usp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clients / Partners Strip */}
      {clients.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0B1E3B]">
              Trusted by Partners & Advisory Teams
            </h2>
            <Link
              to="/clients"
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View partners
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clients.slice(0, 4).map((c) => (
              <div
                key={c.name}
                className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F1F5F9] text-[#0B1E3B]">
                  <Building2 size={18} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0B1E3B]">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{c.type}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials Preview */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E5E7EB] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                  Client Feedback
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#0B1E3B]">
                  What Buyers & Consultants Say
                </h2>
              </div>
              <Link
                to="/testimonials"
                className="text-xs font-semibold text-[#0F766E] hover:underline"
              >
                All reviews
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <div
                  key={t.name}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
                >
                  <div className="flex gap-0.5 text-[#D97706]">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-[#E2E8F0] pt-3">
                    <p className="text-sm font-semibold text-[#0B1E3B]">
                      {t.name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {t.role} • {t.company}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Teaser + Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Scale size={22} className="text-[#0F766E]" />
            <h2 className="mt-3 text-2xl font-bold text-[#0B1E3B]">
              Common Questions
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Quick answers about document privacy, supported Indian land
              records, and our verification scope.
            </p>
            <Link
              to="/faqs"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              <span>Browse all FAQs</span>
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="space-y-3 lg:col-span-7">
            {faqs.slice(0, 3).map((faq) => (
              <div
                key={faq.question}
                className="rounded-lg border border-[#E2E8F0] bg-white p-5"
              >
                <h3 className="text-sm font-semibold text-[#0B1E3B]">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 rounded-2xl bg-[#0B1E3B] p-8 text-white sm:flex sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="text-2xl font-bold">
              Ready to verify your next property dossier?
            </h2>
            <p className="mt-2 text-sm text-[#CBD5E1]">
              Create a secure account or speak with our team about enterprise
              verification packages.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-0">
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <FileSearch size={16} />
              <span>Start Free Dossier</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[44px] items-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default Home;
