import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, CreditCard } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const Services = () => {
  const { content, loading } = useSiteContent();
  const services = content?.services || [];

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Services & Solutions
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Structured Verification Packages for Every Transaction
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1] sm:text-base">
            Transparent INR pricing powered by Razorpay. Choose a pack tailored
            to individual buyers, real-estate investors, or legal teams.
          </p>
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading services..." />
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <span className="w-fit rounded bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A]">
                  {service.category}
                </span>
                <h2 className="mt-4 text-xl font-bold text-[#0B1E3B]">
                  {service.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {service.description}
                </p>
                <p className="mt-5 text-2xl font-bold text-[#0F766E] tabular-nums">
                  {service.priceLabel}
                </p>

                <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#F1F5F9] pt-5 text-xs text-[#334155]">
                  {(service.features || []).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2
                        size={15}
                        className="mt-0.5 shrink-0 text-[#0F766E]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/billing"
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0B1E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142D54]"
                >
                  <CreditCard size={14} />
                  <span>Proceed to Billing</span>
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:flex-row">
            <div>
              <h3 className="text-base font-bold text-[#0B1E3B]">
                Need a custom volume package for your firm?
              </h3>
              <p className="mt-1 text-xs text-[#475569]">
                Contact our enterprise desk for tailored onboarding and backup
                SLAs.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
            >
              <span>Request Quote</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

export default Services;
