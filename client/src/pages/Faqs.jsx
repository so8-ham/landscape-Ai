import { useState } from "react";
import { ChevronDown } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_FAQS = [
  {
    category: "General",
    question: "Does PropertyGuard AI certify clear legal title?",
    answer:
      "No. PropertyGuard AI is a preliminary decision-support tool that highlights potential discrepancies and missing details. Always verify original records with a qualified property-law advocate.",
  },
  {
    category: "Documents",
    question: "Which file formats and document types are supported?",
    answer:
      "You can upload PDF, JPG, JPEG, and PNG files up to 10 MB, including Sale Deeds, Title Deeds, Encumbrance Certificates, Mutation Certificates, Khata/Khasra/Khatian records, and Tax Receipts.",
  },
  {
    category: "Security",
    question: "Are my uploaded property documents kept private?",
    answer:
      "Yes. Files are stored in private, authenticated cloud storage and served only through short-lived signed URLs verified against your account ownership.",
  },
  {
    category: "Billing",
    question: "How do Razorpay payment credits work?",
    answer:
      "Choose a credit pack on the Billing page and complete payment securely via Razorpay (UPI, cards, netbanking). Credits are added after server-side HMAC signature verification.",
  },
];

const Faqs = () => {
  const { content } = useSiteContent();
  const faqs = content?.faqs?.length > 0 ? content.faqs : DEFAULT_FAQS;
  const [openIndex, setOpenIndex] = useState(0);
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(new Set(faqs.map((f) => f.category).filter(Boolean))),
  ];
  const filtered =
    category === "All" ? faqs : faqs.filter((f) => f.category === category);

  return (
    <SiteLayout content={content}>
      <section className="mx-auto max-w-4xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
          FAQs
        </p>
        <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
          Frequently asked{" "}
          <span className="text-[#438D93]">questions.</span>
        </h1>
        <p className="mt-4 text-base text-[#525252]">
          Quick answers on supported land records, privacy, Razorpay billing,
          and our legal scope.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setOpenIndex(0);
              }}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium ${
                category === cat
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[#E6DFD5] bg-white text-[#444444]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-[#E6DFD5] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#438D93]">
                      {faq.category}
                    </span>
                    <h2 className="mt-0.5 text-sm font-bold text-[#111111]">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#666666] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F0EAE2] px-6 py-4 text-sm leading-relaxed text-[#555555]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
};

export default Faqs;
