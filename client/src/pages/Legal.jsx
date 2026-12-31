import { Scale, ShieldCheck } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { LEGAL_DISCLAIMER } from "../utils/formatDate.js";

const Legal = () => {
  const { content } = useSiteContent();
  const legal = content?.legal || {};

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Legal & Compliance
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Privacy Policy & Terms of Service
          </h1>
          <p className="mt-3 text-sm text-[#CBD5E1]">
            Last updated: {legal.lastUpdated || "December 2026"}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7">
          <div className="flex items-center gap-2 text-[#0B1E3B]">
            <ShieldCheck size={20} className="text-[#0F766E]" />
            <h2 className="text-xl font-bold">Privacy Policy</h2>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
            {legal.privacyPolicy ||
              "PropertyGuard AI stores uploaded documents securely in private storage and protects authentication credentials with strong cryptographic hashing."}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7">
          <div className="flex items-center gap-2 text-[#0B1E3B]">
            <Scale size={20} className="text-[#0F766E]" />
            <h2 className="text-xl font-bold">Terms of Service</h2>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#475569]">
            {legal.termsOfService ||
              "PropertyGuard AI is strictly a preliminary decision-support tool. Automated outputs do not constitute legal advice or a title guarantee."}
          </p>
        </div>

        <div className="rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-5 text-xs leading-relaxed text-[#334155]">
          <strong className="text-[#0B1E3B]">Legal Disclaimer: </strong>
          {LEGAL_DISCLAIMER}
        </div>
      </section>
    </SiteLayout>
  );
};

export default Legal;
