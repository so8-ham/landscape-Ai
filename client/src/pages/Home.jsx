import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSearch,
  Scale,
  ShieldCheck,
  Star,
} from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_SERVICES = [
  {
    title: "Single Property Audit",
    category: "Individual Buyers",
    description:
      "Upload Sale Deeds, Tax Receipts, and Encumbrance Certificates for a clear preliminary verification brief.",
    priceLabel: "INR 499",
    features: [
      "OCR & structured field extraction",
      "Cross-document mismatch detection",
      "Downloadable PDF audit report",
    ],
  },
  {
    title: "Investor Pro Due Diligence",
    category: "Investors & Brokers",
    description:
      "Review multiple deals faster with versioned extractions, priority processing, and explainable risk scores.",
    priceLabel: "INR 1,499",
    features: [
      "12 full AI property analyses",
      "Complete extraction version history",
      "Unlimited PDF dossier downloads",
    ],
  },
  {
    title: "Business Portfolio Suite",
    category: "Agencies & Legal Teams",
    description:
      "Centralized workspace with Admin Console, role-based access, activity logs, and database backup tools.",
    priceLabel: "INR 3,999",
    features: [
      "40 full AI property analyses",
      "Admin monitoring & audit trails",
      "Dedicated backup & recovery tools",
    ],
  },
];

const DEFAULT_USPS = [
  {
    title: "Deterministic Cross-Checks",
    description:
      "Normalizes survey, plot, khata, khasra, and area units across multiple documents to surface real discrepancies.",
  },
  {
    title: "Page-Level Citations",
    description:
      "Every flagged indicator links directly back to the source document, page number, and quoted OCR text.",
  },
  {
    title: "All-India Land Records",
    description:
      "Flexible support for state-specific identifiers and private encrypted cloud document storage.",
  },
  {
    title: "Audit-Ready PDF Briefs",
    description:
      "Download formatted due diligence dossiers with severity breakdowns and clear legal disclaimers.",
  },
];

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { content } = useSiteContent();

  const home = content?.home || {};
  const services =
    content?.services?.length > 0 ? content.services : DEFAULT_SERVICES;
  const usps = home.usps?.length > 0 ? home.usps : DEFAULT_USPS;
  const clients = content?.clients || [];
  const testimonials = content?.testimonials || [];
  const faqs = content?.faqs || [];

  return (
    <SiteLayout content={content}>
      {/* Editorial Warm-Cream Hero matching reference screenshot */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="lg:col-span-6">
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-[#111111] sm:text-6xl">
              Property
              <br />
              expertise,
              <br />
              <span className="text-[#438D93]">on your terms.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#525252]">
              {home.heroSubtitle ||
                "Verify Sale Deeds, Encumbrance Certificates, and Indian land records with AI-assisted extraction and clear, evidence-backed risk briefs through one platform."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111111] px-7 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A]"
              >
                <span>{home.primaryCtaText || "Find Property Services"}</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex h-12 items-center rounded-full border border-[#111111]/25 bg-transparent px-7 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-white"
              >
                {isAuthenticated ? "Open Workspace" : "Start Free Audit"}
              </Link>
            </div>
          </div>

          {/* Right Staggered Editorial Visual Composition */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto grid max-w-xl grid-cols-12 gap-4">
              {/* Top Tall Monochrome-Style Card */}
              <div className="col-span-7 rounded-3xl border border-[#E5DFD7] bg-[#E8E6E1] p-6 shadow-sm">
                <div className="flex h-64 flex-col justify-between rounded-2xl bg-[#D9D7D2] p-5 text-[#111111]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-[#438D93]">
                    <FileSearch size={22} />
                  </span>
                  <div>
                    <p className="font-mono-id text-[11px] uppercase tracking-wider text-[#555555]">
                      Sale Deed • Page 02
                    </p>
                    <p className="mt-1 text-lg font-bold leading-snug">
                      OCR & Land Record Extraction
                    </p>
                    <p className="mt-1 text-xs text-[#444444]">
                      Survey, Plot, Khata & Area normalized automatically.
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Verified Firm Badge (Top Right) */}
              <div className="col-span-5 flex flex-col justify-between gap-4 pt-6">
                <div className="rounded-2xl border border-[#ECE6DD] bg-white p-4 shadow-md">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4F4] text-[#438D93]">
                      <ShieldCheck size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#438D93]">
                        Verified Dossier
                      </p>
                      <p className="truncate text-xs font-bold text-[#111111]">
                        Plot 14, Sector V
                      </p>
                      <p className="text-[11px] text-[#777777]">Kolkata, WB</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Right Dark Accent Card */}
                <div className="rounded-3xl border border-[#E5DFD7] bg-[#DDDAD3] p-5">
                  <div className="flex h-40 flex-col justify-between">
                    <span className="w-fit rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#111111]">
                      Risk Audit
                    </span>
                    <div>
                      <p className="text-3xl font-bold text-[#111111] tabular-nums">
                        28+
                      </p>
                      <p className="text-xs font-medium text-[#444444]">
                        Indian States Supported
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Service Price Card (Bottom Left) */}
              <div className="col-span-7 -mt-12 pl-3">
                <div className="rounded-2xl border border-[#ECE6DD] bg-white p-4 shadow-lg">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF4F4] text-[#438D93]">
                      <CheckCircle2 size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#438D93]">
                        Due Diligence Package
                      </p>
                      <p className="truncate text-xs font-bold text-[#111111]">
                        Full Property Audit & PDF
                      </p>
                      <p className="text-[11px] text-[#777777]">
                        PropertyGuard AI
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#111111] tabular-nums">
                        INR 499
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Status Card (Bottom Right) */}
              <div className="col-span-5 -mt-6">
                <div className="rounded-2xl border border-[#ECE6DD] bg-white p-4 shadow-lg">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF4F4] text-[#438D93]">
                      <Scale size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#438D93]">
                        Cross-Check
                      </p>
                      <p className="truncate text-xs font-bold text-[#111111]">
                        Survey No. 104/2
                      </p>
                      <p className="text-[11px] text-[#777777]">Verified</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Goal / Vision Band */}
      <section className="border-y border-[#ECE6DD] bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Our Goal & Vision
          </p>
          <h2 className="mt-3 text-2xl font-bold text-[#111111] sm:text-4xl">
            {home.visionTitle ||
              "Transparent Real-Estate Verification Across India"}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#555555] sm:text-base">
            {home.visionText ||
              "We exist to make property due diligence clear, accessible, and evidence-driven before buyers, investors, and legal teams sign any deed or release capital."}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {(
              home.stats || [
                { label: "Document Types", value: "12+" },
                { label: "States Covered", value: "28+" },
                { label: "Risk Indicators", value: "10" },
                { label: "Initial Audit", value: "< 2 min" },
              ]
            ).map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#ECE6DD] bg-[#FAF7F2] p-4"
              >
                <p className="text-2xl font-bold text-[#111111] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#666666]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
              Clear Pricing
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
              Services & Verification Packages
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/20 bg-white px-5 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
          >
            <span>View all services</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {services.slice(0, 3).map((service) => (
            <div
              key={service.title}
              className="flex flex-col rounded-3xl border border-[#E6DFD5] bg-white p-7"
            >
              <span className="w-fit rounded-full bg-[#EAF4F4] px-3 py-1 text-[11px] font-semibold text-[#438D93]">
                {service.category}
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#111111]">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                {service.description}
              </p>
              <p className="mt-5 text-2xl font-bold text-[#111111] tabular-nums">
                {service.priceLabel}
              </p>
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#F0EAE2] pt-5 text-xs text-[#444444]">
                {(service.features || []).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0 text-[#438D93]"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/billing"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-medium text-white hover:bg-[#2A2A2A]"
              >
                Choose Package
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* USPs */}
      <section className="border-y border-[#ECE6DD] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Why Choose Us
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
            Built for Clarity, Evidence & Speed
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {usps.map((usp, idx) => (
              <div
                key={usp.title}
                className="rounded-2xl border border-[#ECE6DD] bg-[#FAF7F2] p-6"
              >
                <span className="font-mono-id text-xs font-bold text-[#438D93]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-[#111111]">
                  {usp.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                  {usp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners & Testimonials */}
      {(clients.length > 0 || testimonials.length > 0) && (
        <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
          {clients.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#111111]">
                  Our Clients & Partners
                </h2>
                <Link
                  to="/clients"
                  className="text-xs font-semibold text-[#438D93] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {clients.slice(0, 4).map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center gap-3 rounded-2xl border border-[#E6DFD5] bg-white p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
                      <Building2 size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#111111]">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-[#666666]">{c.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {testimonials.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#111111]">
                  Trusted Feedback
                </h2>
                <Link
                  to="/testimonials"
                  className="text-xs font-semibold text-[#438D93] hover:underline"
                >
                  All reviews →
                </Link>
              </div>
              <div className="mt-5 grid gap-6 md:grid-cols-3">
                {testimonials.slice(0, 3).map((t) => (
                  <div
                    key={t.name}
                    className="rounded-3xl border border-[#E6DFD5] bg-white p-6"
                  >
                    <div className="flex gap-0.5 text-[#D97706]">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#444444]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="mt-4 border-t border-[#F0EAE2] pt-3">
                      <p className="text-sm font-bold text-[#111111]">
                        {t.name}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {t.role} • {t.company}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* FAQs & Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {faqs.length > 0 && (
          <div className="mb-14 grid gap-8 rounded-3xl border border-[#E6DFD5] bg-white p-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
                FAQs
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#111111]">
                Quick Answers
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                Everything you need to know about our verification process,
                privacy, and Razorpay billing.
              </p>
              <Link
                to="/faqs"
                className="mt-4 inline-block text-xs font-semibold text-[#438D93] hover:underline"
              >
                Browse all FAQs →
              </Link>
            </div>
            <div className="space-y-4 lg:col-span-8">
              {faqs.slice(0, 3).map((faq) => (
                <div
                  key={faq.question}
                  className="border-b border-[#F0EAE2] pb-4 last:border-none last:pb-0"
                >
                  <h3 className="text-sm font-bold text-[#111111]">
                    {faq.question}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#555555]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-[#111111] p-10 text-center text-white sm:p-14">
          <h2 className="text-2xl font-bold sm:text-4xl">
            Ready to verify before you{" "}
            <span className="text-[#72B7BD]">invest?</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#CCCCCC]">
            Start a structured property dossier today or speak with our team for
            firm-wide verification workflows.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[#111111] hover:bg-[#F3F3F3]"
            >
              <span>Get Started Free</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full border border-white/30 px-7 text-sm font-medium text-white hover:bg-white/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default Home;
