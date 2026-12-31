import { useState } from "react";
import { ChevronDown } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const Faqs = () => {
  const { content, loading } = useSiteContent();
  const faqs = content?.faqs || [];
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
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            FAQs
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            Clear answers on supported Indian land records, document security,
            Razorpay billing, and our legal scope.
          </p>
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading FAQs..." />
      ) : (
        <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setOpenIndex(0);
                }}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                  category === cat
                    ? "border-[#0B1E3B] bg-[#0B1E3B] text-white"
                    : "border-[#E2E8F0] bg-white text-[#475569]"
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
                  className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0F766E]">
                        {faq.category}
                      </span>
                      <h2 className="mt-0.5 text-sm font-semibold text-[#0B1E3B]">
                        {faq.question}
                      </h2>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#64748B] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F1F5F9] px-5 py-4 text-sm leading-relaxed text-[#475569]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

export default Faqs;
