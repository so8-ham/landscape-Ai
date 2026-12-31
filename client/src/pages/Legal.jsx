import { Scale, ShieldCheck } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { LEGAL_DISCLAIMER } from "../utils/formatDate.js";

const Legal = () => {
  const { content } = useSiteContent();
  const legal = content?.legal || {};

  return (
    <SiteLayout content={content}>
      <section className="mx-auto max-w-4xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
          Legal & Compliance
        </p>
        <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
          Privacy Policy &{" "}
          <span className="text-[#438D93]">Terms of Service.</span>
        </h1>
        <p className="mt-3 text-sm text-[#666666]">
          Last updated: {legal.lastUpdated || "December 2026"}
        </p>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-8">
          <div className="flex items-center gap-2 text-[#111111]">
            <ShieldCheck size={20} className="text-[#438D93]" />
            <h2 className="text-xl font-bold">Privacy Policy</h2>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#555555]">
            {legal.privacyPolicy ||
              "PropertyGuard AI collects only the information needed to manage your account, store uploaded property documents privately, run OCR/AI extraction, and process Razorpay payments. Passwords and OTP codes are stored strictly as cryptographic hashes. Documents are never sold or exposed publicly."}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-8">
          <div className="flex items-center gap-2 text-[#111111]">
            <Scale size={20} className="text-[#438D93]" />
            <h2 className="text-xl font-bold">Terms of Service</h2>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#555555]">
            {legal.termsOfService ||
              "By using PropertyGuard AI, you acknowledge that all automated outputs—OCR text, structured extractions, cross-document comparisons, and risk scores—are strictly for preliminary decision support and do not constitute legal advice or a clear title certificate."}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DFD5] bg-white p-5 text-xs leading-relaxed text-[#555555]">
          <strong className="text-[#111111]">Legal Disclaimer: </strong>
          {LEGAL_DISCLAIMER}
        </div>
      </section>
    </SiteLayout>
  );
};

export default Legal;
