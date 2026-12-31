import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, CreditCard } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_SERVICES = [
  {
    title: "Single Property Audit",
    category: "Individual Buyers",
    description:
      "Upload Sale Deeds, Tax Receipts, and Encumbrance Certificates for a clear preliminary verification brief.",
    priceLabel: "INR 499 / 3 credits",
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
    priceLabel: "INR 1,499 / 12 credits",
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
    priceLabel: "INR 3,999 / 40 credits",
    features: [
      "40 full AI property analyses",
      "Admin monitoring & audit trails",
      "Dedicated backup & recovery tools",
    ],
  },
];

const Services = () => {
  const { content } = useSiteContent();
  const services =
    content?.services?.length > 0 ? content.services : DEFAULT_SERVICES;

  return (
    <SiteLayout content={content}>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Find Services
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Verification packages,{" "}
            <span className="text-[#438D93]">clearly priced.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            Transparent INR plans powered by Razorpay. Select the package that
            fits your property purchase, investment pipeline, or legal team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.title}
              className="flex flex-col rounded-3xl border border-[#E6DFD5] bg-white p-7"
            >
              <span className="w-fit rounded-full bg-[#EAF4F4] px-3 py-1 text-[11px] font-semibold text-[#438D93]">
                {service.category}
              </span>
              <h2 className="mt-4 text-xl font-bold text-[#111111]">
                {service.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                {service.description}
              </p>
              <p className="mt-5 text-2xl font-bold text-[#111111] tabular-nums">
                {service.priceLabel}
              </p>

              <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#F0EAE2] pt-5 text-xs text-[#444444]">
                {(service.features || []).map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-[#438D93]"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/billing"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-medium text-white hover:bg-[#2A2A2A]"
              >
                <CreditCard size={14} />
                <span>Proceed to Billing</span>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#E6DFD5] bg-white p-7 sm:flex-row">
          <div>
            <h3 className="text-base font-bold text-[#111111]">
              Need a custom enterprise verification package?
            </h3>
            <p className="mt-1 text-xs text-[#555555]">
              Speak with our team for bulk document audits and tailored support.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#438D93] px-6 text-xs font-semibold text-white hover:bg-[#36757A]"
          >
            <span>Request Quote</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
};

export default Services;
